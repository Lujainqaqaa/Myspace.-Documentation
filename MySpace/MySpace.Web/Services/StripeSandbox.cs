using System.Net.Http.Headers;
using System.Text.Json;
using Microsoft.Extensions.Caching.Memory;

namespace MySpace.Web.Services;

public sealed class StripeSandbox(IConfiguration configuration, IHttpClientFactory clients, IMemoryCache cache, ILogger<StripeSandbox> logger)
{
    private const string Root = "checkout/sessions";
    private static readonly TimeSpan Lifetime = TimeSpan.FromDays(1);
    private readonly Queue<DateTimeOffset> _recent = new();
    internal SemaphoreSlim ProjectLock { get; } = new(1);
    private string Key => configuration["Stripe:TestKey"] ?? configuration["MYSPACE_STRIPE_TEST_KEY"] ?? "";
    public bool Enabled => Key.StartsWith("sk_test_", StringComparison.Ordinal) || Key.StartsWith("rk_test_", StringComparison.Ordinal);
    public sealed record Attempt(string SessionId, string Url, string? QuoteId, int AmountFils, int AmountCents);

    public bool AllowAttempt()
    {
        lock (_recent)
        {
            var now = DateTimeOffset.UtcNow;
            while (_recent.TryPeek(out var time) && time <= now.AddMinutes(-1))
                _recent.Dequeue();
            if (_recent.Count >= 6) return false;
            _recent.Enqueue(now);
            return true;
        }
    }

    public Attempt? Find(Guid token, string? requestId) => cache.Get<Attempt>((token, requestId));
    public void Store(Guid token, string? requestId, Attempt attempt) => cache.Set((token, requestId), attempt, Lifetime);

    public async Task<Attempt> StartAsync(string back, string? quoteId, int amountFils, int amountCents, CancellationToken cancellationToken, bool membership = false)
    {
        var project = quoteId is not null;
        var fields = new Dictionary<string, string>
        {
            ["mode"] = "payment",
            ["success_url"] = back + (membership ? "&membershipPayment=return&stripeSession={CHECKOUT_SESSION_ID}" : project ? "&projectPayment=return" : "?result=return"),
            ["cancel_url"] = back + (membership ? "&membershipPayment=cancelled" : project ? "&projectPayment=cancelled" : "?result=cancelled"),
            ["line_items[0][price_data][currency]"] = "usd",
            ["line_items[0][price_data][unit_amount]"] = amountCents.ToString(System.Globalization.CultureInfo.InvariantCulture),
            ["line_items[0][price_data][product_data][name]"] = membership ? "MySpace membership term test" : project ? "MySpace project payment test" : "MySpace sandbox payment",
            ["line_items[0][quantity]"] = "1"
        };

        if (membership)
        {
            fields["adaptive_pricing[enabled]"] = "false";
            fields["client_reference_id"] = MembershipReference(quoteId!);
        }
        var session = await SendAsync(Root, new FormUrlEncodedContent(fields), cancellationToken);
        var id = session.GetProperty("id").GetString() ?? "";
        var link = session.GetProperty("url").GetString();
        if (!Uri.TryCreate(link, UriKind.Absolute, out var uri) || uri.GetLeftPart(UriPartial.Authority) != "https://checkout.stripe.com"
            || !id.StartsWith("cs_test_", StringComparison.Ordinal) || session.GetProperty("livemode").GetBoolean())
            throw new InvalidDataException("Unexpected Stripe checkout response.");
        return new Attempt(id, uri.AbsoluteUri, quoteId, amountFils, amountCents);
    }

    public async Task<Attempt?> FindMembershipAsync(string sessionId, string reference, int amountFils, CancellationToken cancellationToken)
    {
        var cents = (int)((amountFils * 141L + 500L) / 1000L);
        var session = await SendAsync(Root + "/" + Uri.EscapeDataString(sessionId), null, cancellationToken);
        if (session.GetProperty("livemode").GetBoolean() || session.GetProperty("mode").GetString() != "payment" ||
            session.GetProperty("currency").GetString() != "usd" || session.GetProperty("amount_total").GetInt32() != cents ||
            !session.TryGetProperty("client_reference_id", out var clientReference) ||
            clientReference.GetString() != MembershipReference(reference) ||
            session.GetProperty("status").GetString() != "complete" ||
            session.GetProperty("payment_status").GetString() != "paid") return null;
        return new Attempt(sessionId, "", reference, amountFils, cents);
    }

    private static string MembershipReference(string reference) =>
        Convert.ToHexString(System.Security.Cryptography.SHA256.HashData(System.Text.Encoding.UTF8.GetBytes(reference)));

    public async Task<(string? Status, bool Paid)> ReadAsync(Attempt attempt, CancellationToken cancellationToken)
    {
        var session = await SendAsync(Root + "/" + Uri.EscapeDataString(attempt.SessionId), null, cancellationToken);
        if (session.GetProperty("livemode").GetBoolean() || session.GetProperty("currency").GetString() != "usd"
            || session.GetProperty("amount_total").GetInt32() != attempt.AmountCents)
            throw new InvalidDataException("Unexpected Stripe session.");
        var status = session.GetProperty("status").GetString();
        return (status, status == "complete" && session.GetProperty("payment_status").GetString() == "paid");
    }

    private async Task<JsonElement> SendAsync(string path, HttpContent? body, CancellationToken cancellationToken)
    {
        using var request = new HttpRequestMessage(body is null ? HttpMethod.Get : HttpMethod.Post, path) { Content = body };
        request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", Key);
        using var client = clients.CreateClient("StripeSandbox");
        using var response = await client.SendAsync(request, cancellationToken);
        if (!response.IsSuccessStatusCode)
        {
            string? code = null;
            try
            {
                using var error = JsonDocument.Parse(await response.Content.ReadAsStreamAsync(cancellationToken));
                if (error.RootElement.TryGetProperty("error", out var detail) &&
                    detail.TryGetProperty("code", out var value) && value.ValueKind == JsonValueKind.String)
                    code = value.GetString();
            }
            catch (JsonException) { }
            logger.LogWarning("Stripe sandbox rejected a request with status {Status} and code {Code}.",
                (int)response.StatusCode, code);
            response.EnsureSuccessStatusCode();
        }
        using var json = await JsonDocument.ParseAsync(await response.Content.ReadAsStreamAsync(cancellationToken), cancellationToken: cancellationToken);
        return json.RootElement.Clone();
    }
}
