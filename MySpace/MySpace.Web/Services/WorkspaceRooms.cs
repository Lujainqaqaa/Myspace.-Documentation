using System.Globalization;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using System.Text.Json.Nodes;
using Microsoft.EntityFrameworkCore;
using MySpace.Web.Data;
using MySpace.Web.Models;

namespace MySpace.Web.Services;

public sealed class WorkspaceRooms(MySpaceDbContext db)
{
    internal const string Key = "myspace_rooms";
    internal const string ImportedKey = "__rooms_table_v1";
    private const string Domain = "@workspace.invalid";

    public async Task<string> LoadAsync(Guid workspace, string? legacy, CancellationToken token)
    {
        if (legacy is not null)
        {
            await using var transaction = await db.Database.BeginTransactionAsync(token);
            await LockAsync(workspace, token);
            // Re-read inside the lock: another request may already have imported it.
            if (!await HasMarkerAsync(workspace, token))
            {
                await SaveRowsAsync(workspace, Parse(legacy), token);
                AddMarker(workspace);
                await db.SaveChangesAsync(token);
            }
            await transaction.CommitAsync(token);
        }

        var prefix = Prefix(workspace);
        var rows = await (from room in db.Rooms.AsNoTracking()
                          join owner in db.Users.AsNoTracking() on room.OwnerId equals owner.Id
                          where owner.Email.StartsWith(prefix) && owner.Email.EndsWith(Domain)
                          select room).ToListAsync(token);
        return Serialize(rows);
    }

    public async Task StoreAsync(Guid workspace, string? value, CancellationToken token)
    {
        var rooms = Parse(value ?? "[]");
        await using var transaction = await db.Database.BeginTransactionAsync(token);
        await LockAsync(workspace, token);
        await SaveRowsAsync(workspace, rooms, token);
        if (!await HasMarkerAsync(workspace, token)) AddMarker(workspace);
        await db.SaveChangesAsync(token);
        await transaction.CommitAsync(token);
    }

    private async Task SaveRowsAsync(Guid workspace, IReadOnlyList<RoomInput> inputs, CancellationToken token)
    {
        var prefix = Prefix(workspace);
        var owners = await db.Users.Where(user => user.Email.StartsWith(prefix) && user.Email.EndsWith(Domain))
            .ToDictionaryAsync(user => user.Email, StringComparer.Ordinal, token);
        var rows = await (from room in db.Rooms
                          join owner in db.Users on room.OwnerId equals owner.Id
                          where owner.Email.StartsWith(prefix) && owner.Email.EndsWith(Domain)
                          select room).ToListAsync(token);
        var existing = rows.ToDictionary(room =>
            (room.OwnerId, Text(JsonNode.Parse(room.DesignPreferences)?["record"]?["id"])));
        var kept = new HashSet<long>();

        foreach (var input in inputs)
        {
            var email = OwnerEmail(workspace, input.Owner);
            if (!owners.TryGetValue(email, out var owner))
            {
                owner = new User
                {
                    Email = email, DisplayName = input.Owner.Length == 0 ? "Unassigned demo room" : input.Owner,
                    // Compatibility identity only. The demo login never authenticates this row.
                    PasswordHash = "!", Role = "homeowner", Status = "active"
                };
                db.Users.Add(owner);
                await db.SaveChangesAsync(token);
                owners.Add(email, owner);
            }

            if (!existing.TryGetValue((owner.Id, input.Id), out var room))
            {
                room = new Room { OwnerId = owner.Id };
                db.Rooms.Add(room);
            }
            else
                kept.Add(room.Id);

            room.Name = input.Name;
            room.RoomType = input.Type;
            room.BudgetFils = input.BudgetFils;
            room.WidthM = input.Width;
            room.LengthM = input.Length;
            room.HeightM = input.Height;
            room.DesignPreferences = new JsonObject
            {
                ["order"] = input.Order,
                ["record"] = input.Value
            }.ToJsonString();
        }
        db.Rooms.RemoveRange(rows.Where(room => !kept.Contains(room.Id)));
    }

    private Task<bool> HasMarkerAsync(Guid workspace, CancellationToken token) =>
        db.Set<WorkspaceRecord>().AnyAsync(row => row.WorkspaceId == workspace && row.StorageKey == ImportedKey, token);

    private void AddMarker(Guid workspace) =>
        db.Set<WorkspaceRecord>().Add(new WorkspaceRecord { WorkspaceId = workspace, StorageKey = ImportedKey, JsonValue = "true" });

    private Task LockAsync(Guid workspace, CancellationToken token) => db.Database.ExecuteSqlInterpolatedAsync($"""
        DECLARE @result int;
        EXEC @result = sys.sp_getapplock @Resource = {"MySpace.Rooms." + workspace.ToString("N")},
            @LockMode = 'Exclusive', @LockOwner = 'Transaction', @LockTimeout = 5000;
        IF @result < 0 THROW 51000, 'Could not lock workspace rooms.', 1;
        """, token);

    private static string Serialize(IEnumerable<Room> rows)
    {
        var items = rows.Select(room =>
        {
            var stored = JsonNode.Parse(room.DesignPreferences)!.AsObject();
            var record = stored["record"]!.AsObject();
            record["name"] = room.Name;
            record["type"] = room.RoomType;
            record["budget"] = room.BudgetFils / 1000m;
            if (record["details"] is JsonObject details)
            {
                details["width"] = room.WidthM is decimal width ? JsonValue.Create(width) : JsonValue.Create("");
                details["length"] = room.LengthM is decimal length ? JsonValue.Create(length) : JsonValue.Create("");
                details["height"] = room.HeightM is decimal height ? JsonValue.Create(height) : JsonValue.Create("");
            }
            return (Order: stored["order"]!.GetValue<int>(), Value: record.DeepClone());
        });
        return new JsonArray(items.OrderBy(item => item.Order).Select(item => item.Value).ToArray()).ToJsonString();
    }

    private static IReadOnlyList<RoomInput> Parse(string value)
    {
        if (JsonNode.Parse(value) is not JsonArray array) throw new JsonException("Expected an array of rooms.");
        var result = new List<RoomInput>(array.Count);
        var ids = new HashSet<(string Owner, string Id)>();
        foreach (var item in array)
        {
            if (item is not JsonObject record) throw new JsonException("Expected a room object.");
            var owner = Text(record["ownerEmail"]).Trim().ToLowerInvariant();
            var id = Text(record["id"]);
            var name = Text(record["name"]).Trim();
            var type = Text(record["type"]);
            if (id.Length == 0 || name.Length == 0 || name.Length > 256 || type.Length > 256
                || owner.Length > 320 || !ids.Add((owner, id)))
                throw new JsonException("Invalid or duplicate room.");
            var budget = Number(record["budget"]) ?? 0;
            if (budget < 0 || budget > 1_000_000_000_000m) throw new JsonException("Room budget is out of range.");
            var details = record["details"] as JsonObject;
            result.Add(new RoomInput(id, owner, name, type, (long)Math.Round(budget * 1000, MidpointRounding.AwayFromZero),
                Dimension(details?["width"]), Dimension(details?["length"]), Dimension(details?["height"]),
                result.Count, record.DeepClone()));
        }
        return result;
    }

    private static decimal? Dimension(JsonNode? node)
    {
        var value = Number(node);
        if (value is null or 0) return null;
        if (value < 0.005m || value > 9999.99m) throw new JsonException("Room dimension is out of range.");
        return Math.Round(value.Value, 2, MidpointRounding.AwayFromZero);
    }
    private static decimal? Number(JsonNode? value) => decimal.TryParse(Text(value), NumberStyles.Float,
        CultureInfo.InvariantCulture, out var number) ? number : null;
    private static string Text(JsonNode? value) => value is JsonValue ? value.ToString() : "";
    private static string Prefix(Guid workspace) => $"room-{workspace:N}-";
    private static string OwnerEmail(Guid workspace, string owner) => Prefix(workspace)
        + Convert.ToHexStringLower(SHA256.HashData(Encoding.UTF8.GetBytes(owner))) + Domain;

    private sealed record RoomInput(string Id, string Owner, string Name, string Type, long BudgetFils,
        decimal? Width, decimal? Length, decimal? Height, int Order, JsonNode Value);
}
