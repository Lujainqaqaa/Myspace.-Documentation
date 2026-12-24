using Microsoft.EntityFrameworkCore;
using MySpace.Web.Models;

namespace MySpace.Web.Data;

internal static class WorkspaceRecordModel
{
    internal static void Configure(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<WorkspaceRecord>(entity =>
        {
            entity.ToTable("workspace_records", table =>
                table.HasCheckConstraint("CK_workspace_records_json", "json_value IS NULL OR ISJSON(json_value, VALUE) = 1"));
            entity.HasKey(record => new { record.WorkspaceId, record.StorageKey });
            entity.Property(record => record.WorkspaceId).HasColumnName("workspace_id");
            entity.Property(record => record.StorageKey).HasColumnName("storage_key").HasMaxLength(400)
                .UseCollation("Latin1_General_100_BIN2");
            entity.Property(record => record.JsonValue).HasColumnName("json_value");
        });
    }
}
