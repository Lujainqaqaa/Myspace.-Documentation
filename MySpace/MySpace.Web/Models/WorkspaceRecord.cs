namespace MySpace.Web.Models;

public sealed class WorkspaceRecord
{
    public Guid WorkspaceId { get; set; }
    public string StorageKey { get; set; } = null!;
    public string? JsonValue { get; set; }
}
