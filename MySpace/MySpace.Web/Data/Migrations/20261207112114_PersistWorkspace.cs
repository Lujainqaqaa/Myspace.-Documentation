using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace MySpace.Web.Data.Migrations
{
    /// <inheritdoc />
    public partial class PersistWorkspace : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "workspace_records",
                columns: table => new
                {
                    workspace_id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    storage_key = table.Column<string>(type: "nvarchar(400)", maxLength: 400, nullable: false, collation: "Latin1_General_100_BIN2"),
                    json_value = table.Column<string>(type: "nvarchar(max)", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_workspace_records", x => new { x.workspace_id, x.storage_key });
                    table.CheckConstraint("CK_workspace_records_json", "json_value IS NULL OR ISJSON(json_value, VALUE) = 1");
                });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "workspace_records");
        }
    }
}
