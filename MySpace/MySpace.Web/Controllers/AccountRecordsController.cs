using System.Globalization;
using System.Security.Claims;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.EntityFrameworkCore;
using MySpace.Web.Data;
using Account = MySpace.Web.Models.User;

namespace MySpace.Web.Controllers;

[ApiController]
[Route("api/account")]
[Authorize]
[ResponseCache(NoStore = true, Location = ResponseCacheLocation.None)]
public sealed class AccountRecordsController(MySpaceDbContext db, IPasswordHasher<Account> passwords) : ControllerBase
{
    public sealed record Credentials(string? Email, string? Password);

    [AllowAnonymous]
    [HttpPost("sign-in")]
    [EnableRateLimiting("account-sign-in")]
    [RequestSizeLimit(4096)]
    public async Task<IActionResult> SignIn(Credentials input, CancellationToken ct)
    {
        if (!SameOrigin()) return StatusCode(403);
        if (input.Email?.Trim() is not { Length: > 0 and <= 320 } email ||
            input.Password is not { Length: > 0 and <= 1024 }) return BadRequest();
        if (string.IsNullOrWhiteSpace(db.Database.GetConnectionString())) return StatusCode(503);

        var account = await db.Users.AsNoTracking().SingleOrDefaultAsync(u => u.Email == email.ToLowerInvariant(), ct);
        var valid = false;
        if (account?.Status == "active" && !string.IsNullOrWhiteSpace(account.PasswordHash))
        {
            try
            {
                valid = passwords.VerifyHashedPassword(account, account.PasswordHash, input.Password)
                    != PasswordVerificationResult.Failed;
            }
            catch (FormatException) { }
        }
        if (!valid || account is null) return Unauthorized();

        var identity = new ClaimsIdentity(
            [new Claim(ClaimTypes.NameIdentifier, account.Id.ToString(CultureInfo.InvariantCulture))],
            CookieAuthenticationDefaults.AuthenticationScheme);
        await HttpContext.SignInAsync(CookieAuthenticationDefaults.AuthenticationScheme, new ClaimsPrincipal(identity));
        return Ok(new { account.Id, account.Email, account.DisplayName, account.Role });
    }

    [HttpPost("sign-out")]
    public async Task<IActionResult> SignOutAccount()
    {
        if (!SameOrigin()) return StatusCode(403);
        await HttpContext.SignOutAsync(CookieAuthenticationDefaults.AuthenticationScheme);
        return NoContent();
    }

    [HttpGet("records")]
    public async Task<IActionResult> Records(CancellationToken ct)
    {
        if (!long.TryParse(User.FindFirstValue(ClaimTypes.NameIdentifier), out var id)) return Unauthorized();
        if (string.IsNullOrWhiteSpace(db.Database.GetConnectionString())) return StatusCode(503);
        var account = await db.Users.AsNoTracking().SingleOrDefaultAsync(u => u.Id == id && u.Status == "active", ct);
        if (account is null) return Unauthorized();
        if (account.Role is not ("homeowner" or "designer" or "provider" or "admin")) return StatusCode(403);

        var admin = account.Role == "admin";
        var homeowner = account.Role == "homeowner";
        var requests = db.ServiceRequests.AsNoTracking().Where(r =>
            admin || (homeowner && r.CustomerId == id) ||
            (!homeowner && db.ServiceFormats.Any(format => format.Id == r.ServiceFormatId &&
                db.Services.Any(service => service.Id == format.ServiceId &&
                    db.ProfessionalProfiles.Any(profile => profile.Id == service.ProfileId && profile.UserId == id)))));
        var requestIds = requests.Select(r => r.Id);
        var rooms = db.Rooms.AsNoTracking().Where(r => admin || (homeowner && r.OwnerId == id));
        return Ok(new
        {
            rooms = await rooms.Select(r => new { r.Id, r.Name, r.RoomType, r.BudgetFils }).ToListAsync(ct),
            requests = await requests.Select(r => new { r.Id, r.CustomerId, r.Status, r.CreatedAt }).ToListAsync(ct),
            projects = await db.Projects.AsNoTracking().Where(p => requestIds.Contains(p.RequestId))
                .Select(p => new { p.Id, p.RequestId, p.Name, p.Status, p.Progress }).ToListAsync(ct),
            quotes = await db.Quotes.AsNoTracking().Where(q => requestIds.Contains(q.RequestId))
                .Select(q => new { q.Id, q.RequestId, q.Title, q.AmountFils, q.Status }).ToListAsync(ct)
        });
    }

    private bool SameOrigin() => string.Equals(Request.Headers.Origin.ToString(),
        $"{Request.Scheme}://{Request.Host}", StringComparison.OrdinalIgnoreCase);
}
