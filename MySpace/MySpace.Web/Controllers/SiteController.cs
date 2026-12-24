using Microsoft.AspNetCore.Mvc;

namespace MySpace.Web.Controllers;

public sealed class SiteController : Controller
{
    private static readonly HashSet<string> Pages = new(SitePages.Names, StringComparer.OrdinalIgnoreCase);

    [AcceptVerbs("GET", "HEAD", Route = "/")]
    public IActionResult Home() => View("~/Views/Site/index.cshtml");

    [AcceptVerbs("GET", "HEAD", Route = "/{page}.html")]
    public IActionResult Page(string page)
    {
        var name = page.ToLowerInvariant();
        return Pages.Contains(name) ? View($"~/Views/Site/{name}.cshtml") : NotFound();
    }
}
