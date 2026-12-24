using System.Text.Json;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;
using MySpace.Web.Data;
using MySpace.Web.Models;
using MySpace.Web.Services;

namespace MySpace.Web.Controllers;

// The demo groups its role-switchable records by browser. The HttpOnly cookie
// is the capability for that browser's records and is never part of the JSON.
[Route("api/workspace")]
[ResponseCache(NoStore = true, Location = ResponseCacheLocation.None)]
public sealed class WorkspaceController(MySpaceDbContext db, WorkspaceRooms rooms, ILogger<WorkspaceController> log) : Controller
{
    private const string Cookie = "myspace_workspace";
    private const int MaxSize = 16 * 1024 * 1024;
    private static readonly HashSet<string> Keys = new(StringComparer.Ordinal)
    {
        "myspace_rooms", "myspace_room_ownership_migrated", "myspace_room_projects", "myspace_saved_designs",
        "myspace_service_requests", "myspace_projects", "myspace_project_test_payments",
        "myspace_provider_tools_v1", "myspace_billing_v1", "myspace_professional_profiles",
        "myspace_messages", "myspace_notifications", "myspace_reviews", "myspace_complaints",
        "myspace_content", "myspace_newsletter", "mySpaceFurniturePosts", "mySpaceFurnitureRequests"
    };

    [HttpGet]
    public async Task<IActionResult> Load(CancellationToken cancellationToken)
    {
        if (!IsSameOrigin()) return StatusCode(403);
        if (string.IsNullOrWhiteSpace(db.Database.GetConnectionString())) return DatabaseNotConfigured();
        var incoming = WorkspaceId();
        var workspace = incoming ?? Guid.NewGuid();
        try
        {
            var records = await db.Set<WorkspaceRecord>().AsNoTracking()
                .Where(record => record.WorkspaceId == workspace)
                .ToDictionaryAsync(record => record.StorageKey, record => record.JsonValue, cancellationToken);
            if (records.Remove(WorkspaceRooms.ImportedKey))
                records[WorkspaceRooms.Key] = await rooms.LoadAsync(workspace, null, cancellationToken);
            else if (records.TryGetValue(WorkspaceRooms.Key, out var legacyRooms) && legacyRooms is not null)
            {
                try { records[WorkspaceRooms.Key] = await rooms.LoadAsync(workspace, legacyRooms, cancellationToken); }
                catch (JsonException error) { log.LogWarning(error, "Legacy rooms could not be imported."); }
            }
            if (incoming is null)
            {
                Response.Cookies.Append(Cookie, workspace.ToString("N"), new CookieOptions
                {
                    HttpOnly = true, SameSite = SameSiteMode.Strict, Secure = Request.IsHttps,
                    Path = "/api/workspace", MaxAge = TimeSpan.FromDays(365)
                });
            }
            return Ok(records);
        }
        catch (SqlException error) { return Unavailable(error); }
        catch (InvalidOperationException error) when (error.InnerException is SqlException sql) { return Unavailable(sql); }
    }

    [HttpPost("fresh")]
    public IActionResult StartFresh()
    {
        if (!IsSameOrigin()) return StatusCode(403);
        Response.Cookies.Append(Cookie, Guid.NewGuid().ToString("N"), new CookieOptions
        {
            HttpOnly = true, SameSite = SameSiteMode.Strict, Secure = Request.IsHttps,
            Path = "/api/workspace", MaxAge = TimeSpan.FromDays(365)
        });
        return NoContent();
    }

    [HttpPut]
    [RequestSizeLimit(MaxSize)]
    public async Task<IActionResult> Store(CancellationToken cancellationToken)
    {
        if (!IsSameOrigin() || WorkspaceId() is not Guid workspace) return StatusCode(403);
        if (string.IsNullOrWhiteSpace(db.Database.GetConnectionString())) return DatabaseNotConfigured();
        try
        {
            var change = await Request.ReadFromJsonAsync<WorkspaceChange>(cancellationToken);
            if (change?.Key is not { } key || !IsAllowedKey(key)
                || (change.Value is not null && (change.Value.Length > MaxSize || !IsSafeJson(change.Value))))
                return BadRequest();

            if (key == WorkspaceRooms.Key)
            {
                await rooms.StoreAsync(workspace, change.Value, cancellationToken);
                return NoContent();
            }

            // The initial insert can race with a second request for the same key.
            // Update, attempt insert, then retry the update if the unique key won elsewhere.
            var records = db.Set<WorkspaceRecord>();
            var match = records.Where(record => record.WorkspaceId == workspace && record.StorageKey == key);
            var updated = await match.ExecuteUpdateAsync(update => update.SetProperty(record => record.JsonValue, change.Value), cancellationToken);
            if (updated == 0)
            {
                var added = new WorkspaceRecord { WorkspaceId = workspace, StorageKey = key, JsonValue = change.Value };
                records.Add(added);
                try { await db.SaveChangesAsync(cancellationToken); }
                catch (DbUpdateException error) when (error.InnerException is SqlException { Number: 2601 or 2627 })
                {
                    db.Entry(added).State = EntityState.Detached;
                    await match.ExecuteUpdateAsync(update => update.SetProperty(record => record.JsonValue, change.Value), cancellationToken);
                }
            }
            return NoContent();
        }
        catch (JsonException) { return BadRequest(); }
        catch (InvalidOperationException) when (!Request.HasJsonContentType()) { return BadRequest(); }
        catch (DbUpdateException error) when (error.InnerException is SqlException sql) { return Unavailable(sql); }
        catch (SqlException error) { return Unavailable(error); }
        catch (InvalidOperationException error) when (error.InnerException is SqlException sql) { return Unavailable(sql); }
    }

    private bool IsSameOrigin() => Request.Headers["X-MySpace-Workspace"] == "1"
        && (!Request.Headers.TryGetValue("Origin", out var origin) || origin == $"{Request.Scheme}://{Request.Host}");

    private Guid? WorkspaceId() => Guid.TryParseExact(Request.Cookies[Cookie], "N", out var value) && value != Guid.Empty ? value : null;

    private IActionResult DatabaseNotConfigured() =>
        StatusCode(503, new { error = "Workspace database is not configured." });

    private IActionResult Unavailable(SqlException error)
    {
        log.LogWarning("MySpace workspace storage is unavailable (SQL error {Number}).", error.Number);
        return StatusCode(503, new { error = "Workspace database is unavailable." });
    }

    private static bool IsAllowedKey(string key) => key.Length <= 400 && (Keys.Contains(key)
        || key.StartsWith("myspace_expenses:", StringComparison.Ordinal)
        || key.StartsWith("myspace_home_budget:", StringComparison.Ordinal)
        || key.StartsWith("myspace_project_notes_", StringComparison.Ordinal));

    private static bool IsSafeJson(string value)
    {
        using var document = JsonDocument.Parse(value);
        return !ContainsCredentials(document.RootElement);
    }

    private static bool ContainsCredentials(JsonElement value) => value.ValueKind switch
    {
        JsonValueKind.Object => value.EnumerateObject().Any(property =>
            property.Name.Equals("password", StringComparison.OrdinalIgnoreCase) ||
            property.Name.Equals("passwordHash", StringComparison.OrdinalIgnoreCase) ||
            property.Name.Equals("password_hash", StringComparison.OrdinalIgnoreCase) ||
            ContainsCredentials(property.Value)),
        JsonValueKind.Array => value.EnumerateArray().Any(ContainsCredentials),
        _ => false
    };

    public sealed record WorkspaceChange(string? Key, string? Value);
}

