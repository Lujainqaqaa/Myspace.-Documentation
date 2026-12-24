using System.Text.Json;
using System.Text.RegularExpressions;
using Microsoft.AspNetCore.Mvc;
using MySpace.Web.Services;

namespace MySpace.Web.Controllers;

[Route("api/stripe-sandbox")]
[ResponseCache(NoStore = true, Location = ResponseCacheLocation.None)]
public sealed partial class StripeSandboxController(StripeSandbox stripe) : Controller
{
    private const string TestCookie = "myspace_stripe_test";
    private const string ProjectCookie = "myspace_stripe_project";
    private string Origin => $"{Request.Scheme}://{Request.Host}";

    [HttpGet("config")]
    public IActionResult Config() => Local ? Ok(new { enabled = stripe.Enabled }) : LocalError();

    [HttpPost("checkout")]
    public Task<IActionResult> Checkout(CancellationToken cancellationToken) => Run(true, async () =>
    {
        if (!stripe.AllowAttempt()) return TooMany();
        var attempt = await stripe.StartAsync(Origin + "/stripe-sandbox.html", null, 0, 1000, cancellationToken);
        var token = Guid.NewGuid();
        stripe.Store(token, null, attempt);
        SetCookie(TestCookie, token);
        return Ok(new { url = attempt.Url });
    });

    [HttpGet("status")]
    public Task<IActionResult> Status(CancellationToken cancellationToken) => Run(false, async () =>
    {
        var attempt = stripe.Find(Token(TestCookie), null);
        if (attempt is null) return Error(404, "No recent Checkout session was found in this browser.");
        var (status, paid) = await stripe.ReadAsync(attempt, cancellationToken);
        return Ok(new { paid, status });
    });

    public sealed record ProjectPayment(string? RequestId, string? QuoteId, int? AmountFils);

    [HttpPost("project/checkout")]
    [RequestSizeLimit(2048)]
    public Task<IActionResult> ProjectCheckout(CancellationToken cancellationToken) => Run(true, async () =>
    {
        ProjectPayment? project;
        try { project = await Request.ReadFromJsonAsync<ProjectPayment>(cancellationToken); }
        catch (Exception error) when (error is JsonException or InvalidOperationException)
        {
            return Error(400, "The project payment details are invalid.");
        }
        if (project?.RequestId is not { } requestId || !IdPattern().IsMatch(requestId)
            || project.QuoteId is not { } quoteId || !IdPattern().IsMatch(quoteId)
            || project.AmountFils is not (>= 355 and <= 100000000))
            return Error(400, "The project payment details are invalid or outside the sandbox amount range.");

        var amountFils = project.AmountFils.Value;
        var token = Token(ProjectCookie);
        if (token == Guid.Empty) token = Guid.NewGuid();

        if (!await stripe.ProjectLock.WaitAsync(0, cancellationToken))
            return Error(409, "Checkout is being prepared. Try again shortly.");
        try
        {
            var previous = stripe.Find(token, requestId);
            if (previous is not null)
            {
                var (status, paid) = await stripe.ReadAsync(previous, cancellationToken);
                if (paid) return ProjectResult(previous, status, paid);
                if (status == "open" && previous.QuoteId == quoteId && previous.AmountFils == amountFils)
                    return Ok(new { url = previous.Url });
                if (status != "expired") return Error(409, "This project already has a checkout in progress.");
            }
            if (!stripe.AllowAttempt()) return TooMany();
            var cents = (int)((amountFils * 141L + 500L) / 1000L);
            var back = Origin + "/provider-tools.html?request=" + Uri.EscapeDataString(requestId);
            var attempt = await stripe.StartAsync(back, quoteId, amountFils, cents, cancellationToken);
            stripe.Store(token, requestId, attempt);
            SetCookie(ProjectCookie, token);
            return Ok(new { url = attempt.Url });
        }
        finally { stripe.ProjectLock.Release(); }
    });

    [HttpGet("project/status")]
    public Task<IActionResult> ProjectStatus([FromQuery(Name = "request")] string? requestId, CancellationToken cancellationToken) => Run(false, async () =>
    {
        var attempt = requestId is null ? null : stripe.Find(Token(ProjectCookie), requestId);
        if (attempt is null) return Error(404, "No project Checkout session was found in this browser.");
        var (status, paid) = await stripe.ReadAsync(attempt, cancellationToken);
        return ProjectResult(attempt, status, paid);
    });

    public sealed record Membership(string? Email, string? Plan, string? Cycle, string? StripeSession = null);

    [HttpPost("membership/checkout")]
    [RequestSizeLimit(2048)]
    public Task<IActionResult> MembershipCheckout([FromBody] Membership? input, CancellationToken cancellationToken) =>
        Run(true, async () =>
        {
            if (MembershipDetails(input) is not { } details) return Error(400, "Choose a valid membership plan.");
            const string cookie = "myspace_stripe_membership";
            var token = Token(cookie);
            if (token == Guid.Empty) token = Guid.NewGuid();
            if (!await stripe.ProjectLock.WaitAsync(0, cancellationToken))
                return Error(409, "Checkout is being prepared. Try again shortly.");
            try
            {
                if (stripe.Find(token, details.Reference) is { } previous)
                {
                    var (status, paid) = await stripe.ReadAsync(previous, cancellationToken);
                    if (paid) return MembershipReceipt(previous, true);
                    if (status == "open") return Ok(new { url = previous.Url });
                }
                if (!stripe.AllowAttempt()) return TooMany();
                var back = Origin + "/subscription-checkout.html?plan=" + input!.Plan + "&cycle=" + input.Cycle;
                var attempt = await stripe.StartAsync(back, details.Reference, details.Fils,
                    (int)((details.Fils * 141L + 500L) / 1000L), cancellationToken, membership: true);
                stripe.Store(token, details.Reference, attempt);
                SetCookie(cookie, token);
                return Ok(new { url = attempt.Url });
            }
            finally { stripe.ProjectLock.Release(); }
        });

    [HttpPost("membership/status")]
    [RequestSizeLimit(2048)]
    public Task<IActionResult> MembershipStatus([FromBody] Membership? input, CancellationToken cancellationToken) =>
        Run(true, async () =>
        {
            if (MembershipDetails(input) is not { } details) return Error(400, "Choose a valid membership plan.");
            if (input!.StripeSession is { } session)
            {
                if (session.Length > 120 || !session.StartsWith("cs_test_", StringComparison.Ordinal) ||
                    !IdPattern().IsMatch(session.AsSpan(8).ToString()))
                    return Error(400, "Invalid Stripe test checkout.");
                var completed = await stripe.FindMembershipAsync(session, details.Reference, details.Fils, cancellationToken);
                return completed is null ? Error(409, "Stripe has not confirmed this membership payment.") : MembershipReceipt(completed, true);
            }
            var attempt = stripe.Find(Token("myspace_stripe_membership"), details.Reference);
            if (attempt is null) return Error(404, "No matching membership checkout was found in this browser.");
            var (_, paid) = await stripe.ReadAsync(attempt, cancellationToken);
            return MembershipReceipt(attempt, paid);
        });

    private static (string Reference, int Fils)? MembershipDetails(Membership? input)
    {
        if (input?.Email?.Trim() is not { Length: > 0 and <= 254 } email || !email.Contains('@') ||
            input.Cycle is not ("monthly" or "annual")) return null;
        var monthly = input.Plan switch { "essential" => 9000, "professional" => 19000, "business" => 39000, _ => 0 };
        if (monthly == 0) return null;
        return ($"membership:{email.ToLowerInvariant()}:{input.Plan}:{input.Cycle}",
            input.Cycle == "annual" ? monthly * 48 / 5 : monthly);
    }

    private IActionResult MembershipReceipt(StripeSandbox.Attempt attempt, bool paid) =>
        Ok(new { paid, amountFils = attempt.AmountFils, amountCents = attempt.AmountCents,
            receipt = paid ? Convert.ToHexString(System.Security.Cryptography.SHA256.HashData(
                System.Text.Encoding.UTF8.GetBytes(attempt.SessionId))) : null });

    [Route("{**unused}", Order = 9)]
    public IActionResult Unknown() => !Local ? LocalError() : !stripe.Enabled
        ? Error(503, "Stripe sandbox is not configured.")
        : Error(404, "Stripe sandbox action unavailable.");

    private async Task<IActionResult> Run(bool verifyOrigin, Func<Task<IActionResult>> action)
    {
        if (!Local) return LocalError();
        if (!stripe.Enabled) return Error(503, "Stripe sandbox is not configured.");
        if (verifyOrigin && Request.Headers.Origin != Origin) return Error(403, "Start Checkout from MySpace.");
        try { return await action(); }
        catch (BadHttpRequestException error) { return Error(error.StatusCode, "The project payment details are invalid."); }
        catch (Exception error) when (error is HttpRequestException or OperationCanceledException or JsonException
            or InvalidDataException or KeyNotFoundException or FormatException or InvalidOperationException)
        {
            return Error(502, "Could not reach Stripe Checkout. Verify your test key and connection, then retry.");
        }
    }

    private bool Local => (Request.Host.Host is "127.0.0.1" or "localhost")
        && HttpContext.Connection.RemoteIpAddress is { } address && System.Net.IPAddress.IsLoopback(address);
    private static IActionResult LocalError() => Error(403, "Open MySpace using its local address.");
    private static IActionResult TooMany() => Error(429, "Too many attempts. Try again shortly.");
    private static IActionResult Error(int code, string message) => new ObjectResult(new { error = message }) { StatusCode = code };
    private IActionResult ProjectResult(StripeSandbox.Attempt attempt, string? status, bool paid) =>
        Ok(new { status, paid, quoteId = attempt.QuoteId, amountFils = attempt.AmountFils, amountCents = attempt.AmountCents });
    private Guid Token(string name) => Guid.TryParse(Request.Cookies[name], out var token) ? token : Guid.Empty;
    private void SetCookie(string name, Guid token) => Response.Cookies.Append(name, token.ToString(), new CookieOptions
    {
        HttpOnly = true, SameSite = SameSiteMode.Lax, Secure = Request.IsHttps,
        Path = "/api/stripe-sandbox", MaxAge = TimeSpan.FromDays(1)
    });

    [GeneratedRegex(@"\A[A-Za-z0-9_-]{1,80}\z")]
    private static partial Regex IdPattern();
}
