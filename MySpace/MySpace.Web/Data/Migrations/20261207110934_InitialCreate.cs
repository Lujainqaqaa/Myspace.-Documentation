using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace MySpace.Web.Data.Migrations
{
    /// <inheritdoc />
    public partial class InitialCreate : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "newsletter_subscriptions",
                columns: table => new
                {
                    id = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    email = table.Column<string>(type: "nvarchar(320)", nullable: false),
                    created_at = table.Column<DateTimeOffset>(type: "datetimeoffset", nullable: false, defaultValueSql: "TODATETIMEOFFSET(SYSUTCDATETIME(), 0)")
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_newsletter_subscriptions", x => x.id);
                    table.CheckConstraint("CK_newsletter_subscriptions_email", "[email] COLLATE Latin1_General_100_BIN2 = LOWER([email]) COLLATE Latin1_General_100_BIN2");
                });

            migrationBuilder.CreateTable(
                name: "plans",
                columns: table => new
                {
                    id = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    code = table.Column<string>(type: "nvarchar(450)", nullable: false),
                    name = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    monthly_fils = table.Column<long>(type: "bigint", nullable: false),
                    portfolio_limit = table.Column<short>(type: "smallint", nullable: false),
                    features = table.Column<string>(type: "nvarchar(max)", nullable: false, defaultValueSql: "N'[]'")
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_plans", x => x.id);
                    table.CheckConstraint("CK_plans_features_json", "ISJSON([features]) = 1");
                    table.CheckConstraint("CK_plans_monthly_fils", "[monthly_fils] >= 0");
                    table.CheckConstraint("CK_plans_portfolio_limit", "[portfolio_limit] >= 0");
                });

            migrationBuilder.CreateTable(
                name: "users",
                columns: table => new
                {
                    id = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    email = table.Column<string>(type: "nvarchar(320)", nullable: false),
                    display_name = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    password_hash = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    role = table.Column<string>(type: "nvarchar(9)", nullable: false, collation: "Latin1_General_100_BIN2"),
                    status = table.Column<string>(type: "nvarchar(9)", nullable: false, defaultValueSql: "N'active'", collation: "Latin1_General_100_BIN2"),
                    city = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    phone = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    created_at = table.Column<DateTimeOffset>(type: "datetimeoffset", nullable: false, defaultValueSql: "TODATETIMEOFFSET(SYSUTCDATETIME(), 0)")
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_users", x => x.id);
                    table.CheckConstraint("CK_users_email", "[email] COLLATE Latin1_General_100_BIN2 = LOWER([email]) COLLATE Latin1_General_100_BIN2");
                    table.CheckConstraint("CK_users_role_enum", "[role] IN (N'homeowner', N'designer', N'provider', N'admin', N'moderator', N'support')");
                    table.CheckConstraint("CK_users_status_enum", "[status] IN (N'active', N'suspended')");
                });

            migrationBuilder.CreateTable(
                name: "assets",
                columns: table => new
                {
                    id = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    uploaded_by = table.Column<long>(type: "bigint", nullable: false),
                    storage_key = table.Column<string>(type: "nvarchar(450)", nullable: false),
                    file_name = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    content_type = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    size_bytes = table.Column<long>(type: "bigint", nullable: false),
                    created_at = table.Column<DateTimeOffset>(type: "datetimeoffset", nullable: false, defaultValueSql: "TODATETIMEOFFSET(SYSUTCDATETIME(), 0)")
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_assets", x => x.id);
                    table.CheckConstraint("CK_assets_size_bytes", "[size_bytes] > 0");
                    table.ForeignKey(
                        name: "FK_assets_users_uploaded_by",
                        column: x => x.uploaded_by,
                        principalTable: "users",
                        principalColumn: "id");
                });

            migrationBuilder.CreateTable(
                name: "site_content",
                columns: table => new
                {
                    id = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    author_id = table.Column<long>(type: "bigint", nullable: true),
                    title = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    content_type = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    body = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    status = table.Column<string>(type: "nvarchar(9)", nullable: false, defaultValueSql: "N'draft'", collation: "Latin1_General_100_BIN2"),
                    created_at = table.Column<DateTimeOffset>(type: "datetimeoffset", nullable: false, defaultValueSql: "TODATETIMEOFFSET(SYSUTCDATETIME(), 0)")
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_site_content", x => x.id);
                    table.CheckConstraint("CK_site_content_status_enum", "[status] IN (N'draft', N'published', N'hidden')");
                    table.ForeignKey(
                        name: "FK_site_content_users_author_id",
                        column: x => x.author_id,
                        principalTable: "users",
                        principalColumn: "id");
                });

            migrationBuilder.CreateTable(
                name: "subscriptions",
                columns: table => new
                {
                    id = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    user_id = table.Column<long>(type: "bigint", nullable: false),
                    plan_id = table.Column<long>(type: "bigint", nullable: false),
                    cycle = table.Column<string>(type: "nvarchar(7)", nullable: false, collation: "Latin1_General_100_BIN2"),
                    mode = table.Column<string>(type: "nvarchar(4)", nullable: false, collation: "Latin1_General_100_BIN2"),
                    status = table.Column<string>(type: "nvarchar(9)", nullable: false, defaultValueSql: "N'pending'", collation: "Latin1_General_100_BIN2"),
                    starts_at = table.Column<DateTimeOffset>(type: "datetimeoffset", nullable: false),
                    ends_at = table.Column<DateTimeOffset>(type: "datetimeoffset", nullable: false),
                    cancel_at_period_end = table.Column<bool>(type: "bit", nullable: false, defaultValue: false),
                    external_subscription_id = table.Column<string>(type: "nvarchar(450)", nullable: true),
                    created_at = table.Column<DateTimeOffset>(type: "datetimeoffset", nullable: false, defaultValueSql: "TODATETIMEOFFSET(SYSUTCDATETIME(), 0)")
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_subscriptions", x => x.id);
                    table.CheckConstraint("CK_subscriptions_cycle_enum", "[cycle] IN (N'monthly', N'annual')");
                    table.CheckConstraint("CK_subscriptions_mode_enum", "[mode] IN (N'demo', N'live')");
                    table.CheckConstraint("CK_subscriptions_rule_1", "[ends_at] > [starts_at]");
                    table.CheckConstraint("CK_subscriptions_status_enum", "[status] IN (N'pending', N'active', N'expired', N'cancelled')");
                    table.ForeignKey(
                        name: "FK_subscriptions_plans_plan_id",
                        column: x => x.plan_id,
                        principalTable: "plans",
                        principalColumn: "id");
                    table.ForeignKey(
                        name: "FK_subscriptions_users_user_id",
                        column: x => x.user_id,
                        principalTable: "users",
                        principalColumn: "id");
                });

            migrationBuilder.CreateTable(
                name: "support_tickets",
                columns: table => new
                {
                    id = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    owner_id = table.Column<long>(type: "bigint", nullable: true),
                    contact_email = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    issue = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    status = table.Column<string>(type: "nvarchar(9)", nullable: false, defaultValueSql: "N'open'", collation: "Latin1_General_100_BIN2"),
                    updated_at = table.Column<DateTimeOffset>(type: "datetimeoffset", nullable: true),
                    created_at = table.Column<DateTimeOffset>(type: "datetimeoffset", nullable: false, defaultValueSql: "TODATETIMEOFFSET(SYSUTCDATETIME(), 0)")
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_support_tickets", x => x.id);
                    table.CheckConstraint("CK_support_tickets_status_enum", "[status] IN (N'open', N'in_review', N'resolved')");
                    table.ForeignKey(
                        name: "FK_support_tickets_users_owner_id",
                        column: x => x.owner_id,
                        principalTable: "users",
                        principalColumn: "id");
                });

            migrationBuilder.CreateTable(
                name: "user_settings",
                columns: table => new
                {
                    id = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    user_id = table.Column<long>(type: "bigint", nullable: false),
                    preferences = table.Column<string>(type: "nvarchar(max)", nullable: false, defaultValueSql: "N'{}'"),
                    updated_at = table.Column<DateTimeOffset>(type: "datetimeoffset", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_user_settings", x => x.id);
                    table.CheckConstraint("CK_user_settings_preferences_json", "ISJSON([preferences]) = 1");
                    table.ForeignKey(
                        name: "FK_user_settings_users_user_id",
                        column: x => x.user_id,
                        principalTable: "users",
                        principalColumn: "id");
                });

            migrationBuilder.CreateTable(
                name: "furniture_products",
                columns: table => new
                {
                    id = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    image_asset_id = table.Column<long>(type: "bigint", nullable: true),
                    name = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    category = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    retailer = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    retailer_url = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    material_details = table.Column<string>(type: "nvarchar(max)", nullable: false, defaultValueSql: "N'{}'"),
                    price_fils = table.Column<long>(type: "bigint", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_furniture_products", x => x.id);
                    table.CheckConstraint("CK_furniture_products_material_details_json", "ISJSON([material_details]) = 1");
                    table.CheckConstraint("CK_furniture_products_price_fils", "[price_fils] >= 0");
                    table.ForeignKey(
                        name: "FK_furniture_products_assets_image_asset_id",
                        column: x => x.image_asset_id,
                        principalTable: "assets",
                        principalColumn: "id");
                });

            migrationBuilder.CreateTable(
                name: "professional_profiles",
                columns: table => new
                {
                    id = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    user_id = table.Column<long>(type: "bigint", nullable: false),
                    portrait_asset_id = table.Column<long>(type: "bigint", nullable: true),
                    studio_name = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    specialty = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    city = table.Column<string>(type: "nvarchar(450)", nullable: false),
                    bio = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    starting_price_fils = table.Column<long>(type: "bigint", nullable: false),
                    availability = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    status = table.Column<string>(type: "nvarchar(14)", nullable: false, defaultValueSql: "N'draft'", collation: "Latin1_General_100_BIN2"),
                    reviewed_at = table.Column<DateTimeOffset>(type: "datetimeoffset", nullable: true),
                    created_at = table.Column<DateTimeOffset>(type: "datetimeoffset", nullable: false, defaultValueSql: "TODATETIMEOFFSET(SYSUTCDATETIME(), 0)")
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_professional_profiles", x => x.id);
                    table.CheckConstraint("CK_professional_profiles_starting_price_fils", "[starting_price_fils] >= 0");
                    table.CheckConstraint("CK_professional_profiles_status_enum", "[status] IN (N'draft', N'pending_review', N'approved', N'rejected')");
                    table.ForeignKey(
                        name: "FK_professional_profiles_assets_portrait_asset_id",
                        column: x => x.portrait_asset_id,
                        principalTable: "assets",
                        principalColumn: "id");
                    table.ForeignKey(
                        name: "FK_professional_profiles_users_user_id",
                        column: x => x.user_id,
                        principalTable: "users",
                        principalColumn: "id");
                });

            migrationBuilder.CreateTable(
                name: "reuse_listings",
                columns: table => new
                {
                    id = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    owner_id = table.Column<long>(type: "bigint", nullable: false),
                    photo_asset_id = table.Column<long>(type: "bigint", nullable: true),
                    title = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    category = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    city = table.Column<string>(type: "nvarchar(450)", nullable: false),
                    description = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    price_fils = table.Column<long>(type: "bigint", nullable: false),
                    kind = table.Column<string>(type: "nvarchar(8)", nullable: false, collation: "Latin1_General_100_BIN2"),
                    condition = table.Column<string>(type: "nvarchar(8)", nullable: false, collation: "Latin1_General_100_BIN2"),
                    status = table.Column<string>(type: "nvarchar(8)", nullable: false, defaultValueSql: "N'pending'", collation: "Latin1_General_100_BIN2"),
                    created_at = table.Column<DateTimeOffset>(type: "datetimeoffset", nullable: false, defaultValueSql: "TODATETIMEOFFSET(SYSUTCDATETIME(), 0)")
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_reuse_listings", x => x.id);
                    table.CheckConstraint("CK_reuse_listings_condition_enum", "[condition] IN (N'like_new', N'good', N'fair')");
                    table.CheckConstraint("CK_reuse_listings_kind_enum", "[kind] IN (N'reuse', N'donate', N'exchange', N'borrow')");
                    table.CheckConstraint("CK_reuse_listings_price_fils", "[price_fils] >= 0");
                    table.CheckConstraint("CK_reuse_listings_status_enum", "[status] IN (N'pending', N'approved', N'rejected', N'hidden')");
                    table.ForeignKey(
                        name: "FK_reuse_listings_assets_photo_asset_id",
                        column: x => x.photo_asset_id,
                        principalTable: "assets",
                        principalColumn: "id");
                    table.ForeignKey(
                        name: "FK_reuse_listings_users_owner_id",
                        column: x => x.owner_id,
                        principalTable: "users",
                        principalColumn: "id");
                });

            migrationBuilder.CreateTable(
                name: "rooms",
                columns: table => new
                {
                    id = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    owner_id = table.Column<long>(type: "bigint", nullable: false),
                    photo_asset_id = table.Column<long>(type: "bigint", nullable: true),
                    name = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    room_type = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    width_m = table.Column<decimal>(type: "decimal(6,2)", nullable: true),
                    length_m = table.Column<decimal>(type: "decimal(6,2)", nullable: true),
                    height_m = table.Column<decimal>(type: "decimal(6,2)", nullable: true),
                    budget_fils = table.Column<long>(type: "bigint", nullable: false),
                    design_preferences = table.Column<string>(type: "nvarchar(max)", nullable: false, defaultValueSql: "N'{}'"),
                    created_at = table.Column<DateTimeOffset>(type: "datetimeoffset", nullable: false, defaultValueSql: "TODATETIMEOFFSET(SYSUTCDATETIME(), 0)")
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_rooms", x => x.id);
                    table.CheckConstraint("CK_rooms_budget_fils", "[budget_fils] >= 0");
                    table.CheckConstraint("CK_rooms_design_preferences_json", "ISJSON([design_preferences]) = 1");
                    table.CheckConstraint("CK_rooms_height_m", "[height_m] > 0");
                    table.CheckConstraint("CK_rooms_length_m", "[length_m] > 0");
                    table.CheckConstraint("CK_rooms_width_m", "[width_m] > 0");
                    table.ForeignKey(
                        name: "FK_rooms_assets_photo_asset_id",
                        column: x => x.photo_asset_id,
                        principalTable: "assets",
                        principalColumn: "id");
                    table.ForeignKey(
                        name: "FK_rooms_users_owner_id",
                        column: x => x.owner_id,
                        principalTable: "users",
                        principalColumn: "id");
                });

            migrationBuilder.CreateTable(
                name: "subscription_invoices",
                columns: table => new
                {
                    id = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    subscription_id = table.Column<long>(type: "bigint", nullable: false),
                    amount_fils = table.Column<long>(type: "bigint", nullable: false),
                    currency = table.Column<string>(type: "nvarchar(3)", nullable: false, collation: "Latin1_General_100_BIN2"),
                    status = table.Column<string>(type: "nvarchar(9)", nullable: false, collation: "Latin1_General_100_BIN2"),
                    external_invoice_id = table.Column<string>(type: "nvarchar(450)", nullable: true),
                    paid_at = table.Column<DateTimeOffset>(type: "datetimeoffset", nullable: true),
                    created_at = table.Column<DateTimeOffset>(type: "datetimeoffset", nullable: false, defaultValueSql: "TODATETIMEOFFSET(SYSUTCDATETIME(), 0)")
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_subscription_invoices", x => x.id);
                    table.CheckConstraint("CK_subscription_invoices_amount_fils", "[amount_fils] >= 0");
                    table.CheckConstraint("CK_subscription_invoices_currency_enum", "[currency] IN (N'JOD')");
                    table.CheckConstraint("CK_subscription_invoices_status_enum", "[status] IN (N'simulated', N'open', N'paid', N'failed', N'void')");
                    table.ForeignKey(
                        name: "FK_subscription_invoices_subscriptions_subscription_id",
                        column: x => x.subscription_id,
                        principalTable: "subscriptions",
                        principalColumn: "id");
                });

            migrationBuilder.CreateTable(
                name: "conversations",
                columns: table => new
                {
                    id = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    homeowner_id = table.Column<long>(type: "bigint", nullable: false),
                    profile_id = table.Column<long>(type: "bigint", nullable: false),
                    created_at = table.Column<DateTimeOffset>(type: "datetimeoffset", nullable: false, defaultValueSql: "TODATETIMEOFFSET(SYSUTCDATETIME(), 0)")
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_conversations", x => x.id);
                    table.ForeignKey(
                        name: "FK_conversations_professional_profiles_profile_id",
                        column: x => x.profile_id,
                        principalTable: "professional_profiles",
                        principalColumn: "id");
                    table.ForeignKey(
                        name: "FK_conversations_users_homeowner_id",
                        column: x => x.homeowner_id,
                        principalTable: "users",
                        principalColumn: "id");
                });

            migrationBuilder.CreateTable(
                name: "portfolio_items",
                columns: table => new
                {
                    id = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    profile_id = table.Column<long>(type: "bigint", nullable: false),
                    asset_id = table.Column<long>(type: "bigint", nullable: false),
                    caption = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    position = table.Column<int>(type: "int", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_portfolio_items", x => x.id);
                    table.CheckConstraint("CK_portfolio_items_position", "[position] >= 0");
                    table.ForeignKey(
                        name: "FK_portfolio_items_assets_asset_id",
                        column: x => x.asset_id,
                        principalTable: "assets",
                        principalColumn: "id");
                    table.ForeignKey(
                        name: "FK_portfolio_items_professional_profiles_profile_id",
                        column: x => x.profile_id,
                        principalTable: "professional_profiles",
                        principalColumn: "id");
                });

            migrationBuilder.CreateTable(
                name: "services",
                columns: table => new
                {
                    id = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    profile_id = table.Column<long>(type: "bigint", nullable: false),
                    name = table.Column<string>(type: "nvarchar(450)", nullable: false),
                    description = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    active = table.Column<bool>(type: "bit", nullable: false, defaultValue: true),
                    created_at = table.Column<DateTimeOffset>(type: "datetimeoffset", nullable: false, defaultValueSql: "TODATETIMEOFFSET(SYSUTCDATETIME(), 0)")
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_services", x => x.id);
                    table.ForeignKey(
                        name: "FK_services_professional_profiles_profile_id",
                        column: x => x.profile_id,
                        principalTable: "professional_profiles",
                        principalColumn: "id");
                });

            migrationBuilder.CreateTable(
                name: "reuse_requests",
                columns: table => new
                {
                    id = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    listing_id = table.Column<long>(type: "bigint", nullable: false),
                    requester_id = table.Column<long>(type: "bigint", nullable: false),
                    message = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    exchange_offer = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    borrow_days = table.Column<int>(type: "int", nullable: true),
                    status = table.Column<string>(type: "nvarchar(8)", nullable: false, defaultValueSql: "N'pending'", collation: "Latin1_General_100_BIN2"),
                    created_at = table.Column<DateTimeOffset>(type: "datetimeoffset", nullable: false, defaultValueSql: "TODATETIMEOFFSET(SYSUTCDATETIME(), 0)")
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_reuse_requests", x => x.id);
                    table.CheckConstraint("CK_reuse_requests_borrow_days", "[borrow_days] > 0");
                    table.CheckConstraint("CK_reuse_requests_status_enum", "[status] IN (N'pending', N'accepted', N'rejected')");
                    table.ForeignKey(
                        name: "FK_reuse_requests_reuse_listings_listing_id",
                        column: x => x.listing_id,
                        principalTable: "reuse_listings",
                        principalColumn: "id");
                    table.ForeignKey(
                        name: "FK_reuse_requests_users_requester_id",
                        column: x => x.requester_id,
                        principalTable: "users",
                        principalColumn: "id");
                });

            migrationBuilder.CreateTable(
                name: "expenses",
                columns: table => new
                {
                    id = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    room_id = table.Column<long>(type: "bigint", nullable: false),
                    name = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    category = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    planned_fils = table.Column<long>(type: "bigint", nullable: false),
                    actual_fils = table.Column<long>(type: "bigint", nullable: false),
                    expense_on = table.Column<DateOnly>(type: "date", nullable: false),
                    created_at = table.Column<DateTimeOffset>(type: "datetimeoffset", nullable: false, defaultValueSql: "TODATETIMEOFFSET(SYSUTCDATETIME(), 0)")
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_expenses", x => x.id);
                    table.CheckConstraint("CK_expenses_actual_fils", "[actual_fils] >= 0");
                    table.CheckConstraint("CK_expenses_planned_fils", "[planned_fils] >= 0");
                    table.ForeignKey(
                        name: "FK_expenses_rooms_room_id",
                        column: x => x.room_id,
                        principalTable: "rooms",
                        principalColumn: "id");
                });

            migrationBuilder.CreateTable(
                name: "saved_designs",
                columns: table => new
                {
                    id = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    room_id = table.Column<long>(type: "bigint", nullable: false),
                    name = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    style = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    variant = table.Column<int>(type: "int", nullable: false),
                    suggestions = table.Column<string>(type: "nvarchar(max)", nullable: false, defaultValueSql: "N'[]'"),
                    created_at = table.Column<DateTimeOffset>(type: "datetimeoffset", nullable: false, defaultValueSql: "TODATETIMEOFFSET(SYSUTCDATETIME(), 0)")
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_saved_designs", x => x.id);
                    table.CheckConstraint("CK_saved_designs_suggestions_json", "ISJSON([suggestions]) = 1");
                    table.CheckConstraint("CK_saved_designs_variant", "[variant] >= 0");
                    table.ForeignKey(
                        name: "FK_saved_designs_rooms_room_id",
                        column: x => x.room_id,
                        principalTable: "rooms",
                        principalColumn: "id");
                });

            migrationBuilder.CreateTable(
                name: "messages",
                columns: table => new
                {
                    id = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    conversation_id = table.Column<long>(type: "bigint", nullable: false),
                    sender_id = table.Column<long>(type: "bigint", nullable: false),
                    attachment_asset_id = table.Column<long>(type: "bigint", nullable: true),
                    body = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    created_at = table.Column<DateTimeOffset>(type: "datetimeoffset", nullable: false, defaultValueSql: "TODATETIMEOFFSET(SYSUTCDATETIME(), 0)")
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_messages", x => x.id);
                    table.CheckConstraint("CK_messages_rule_1", "NULLIF(TRIM([body]), N'') IS NOT NULL OR [attachment_asset_id] IS NOT NULL");
                    table.ForeignKey(
                        name: "FK_messages_assets_attachment_asset_id",
                        column: x => x.attachment_asset_id,
                        principalTable: "assets",
                        principalColumn: "id");
                    table.ForeignKey(
                        name: "FK_messages_conversations_conversation_id",
                        column: x => x.conversation_id,
                        principalTable: "conversations",
                        principalColumn: "id");
                    table.ForeignKey(
                        name: "FK_messages_users_sender_id",
                        column: x => x.sender_id,
                        principalTable: "users",
                        principalColumn: "id");
                });

            migrationBuilder.CreateTable(
                name: "service_formats",
                columns: table => new
                {
                    id = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    service_id = table.Column<long>(type: "bigint", nullable: false),
                    format = table.Column<string>(type: "nvarchar(11)", nullable: false, collation: "Latin1_General_100_BIN2")
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_service_formats", x => x.id);
                    table.CheckConstraint("CK_service_formats_format_enum", "[format] IN (N'remote', N'visit', N'supervision')");
                    table.ForeignKey(
                        name: "FK_service_formats_services_service_id",
                        column: x => x.service_id,
                        principalTable: "services",
                        principalColumn: "id");
                });

            migrationBuilder.CreateTable(
                name: "service_requests",
                columns: table => new
                {
                    id = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    customer_id = table.Column<long>(type: "bigint", nullable: false),
                    room_id = table.Column<long>(type: "bigint", nullable: true),
                    service_format_id = table.Column<long>(type: "bigint", nullable: false),
                    description = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    preferred_date = table.Column<DateOnly>(type: "date", nullable: true),
                    visit_area = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    budget_fils = table.Column<long>(type: "bigint", nullable: false),
                    status = table.Column<string>(type: "nvarchar(9)", nullable: false, defaultValueSql: "N'pending'", collation: "Latin1_General_100_BIN2"),
                    responded_at = table.Column<DateTimeOffset>(type: "datetimeoffset", nullable: true),
                    created_at = table.Column<DateTimeOffset>(type: "datetimeoffset", nullable: false, defaultValueSql: "TODATETIMEOFFSET(SYSUTCDATETIME(), 0)")
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_service_requests", x => x.id);
                    table.CheckConstraint("CK_service_requests_budget_fils", "[budget_fils] >= 0");
                    table.CheckConstraint("CK_service_requests_status_enum", "[status] IN (N'pending', N'accepted', N'rejected', N'cancelled')");
                    table.ForeignKey(
                        name: "FK_service_requests_rooms_room_id",
                        column: x => x.room_id,
                        principalTable: "rooms",
                        principalColumn: "id");
                    table.ForeignKey(
                        name: "FK_service_requests_service_formats_service_format_id",
                        column: x => x.service_format_id,
                        principalTable: "service_formats",
                        principalColumn: "id");
                    table.ForeignKey(
                        name: "FK_service_requests_users_customer_id",
                        column: x => x.customer_id,
                        principalTable: "users",
                        principalColumn: "id");
                });

            migrationBuilder.CreateTable(
                name: "appointments",
                columns: table => new
                {
                    id = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    request_id = table.Column<long>(type: "bigint", nullable: false),
                    proposed_by = table.Column<long>(type: "bigint", nullable: false),
                    kind = table.Column<string>(type: "nvarchar(14)", nullable: false, collation: "Latin1_General_100_BIN2"),
                    starts_at = table.Column<DateTimeOffset>(type: "datetimeoffset", nullable: false),
                    location = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    status = table.Column<string>(type: "nvarchar(10)", nullable: false, defaultValueSql: "N'pending'", collation: "Latin1_General_100_BIN2"),
                    created_at = table.Column<DateTimeOffset>(type: "datetimeoffset", nullable: false, defaultValueSql: "TODATETIMEOFFSET(SYSUTCDATETIME(), 0)")
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_appointments", x => x.id);
                    table.CheckConstraint("CK_appointments_kind_enum", "[kind] IN (N'site_visit', N'workshop_visit', N'sample_pickup')");
                    table.CheckConstraint("CK_appointments_status_enum", "[status] IN (N'pending', N'confirmed', N'declined', N'superseded')");
                    table.ForeignKey(
                        name: "FK_appointments_service_requests_request_id",
                        column: x => x.request_id,
                        principalTable: "service_requests",
                        principalColumn: "id");
                    table.ForeignKey(
                        name: "FK_appointments_users_proposed_by",
                        column: x => x.proposed_by,
                        principalTable: "users",
                        principalColumn: "id");
                });

            migrationBuilder.CreateTable(
                name: "projects",
                columns: table => new
                {
                    id = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    request_id = table.Column<long>(type: "bigint", nullable: false),
                    name = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    status = table.Column<string>(type: "nvarchar(21)", nullable: false, defaultValueSql: "N'accepted'", collation: "Latin1_General_100_BIN2"),
                    progress = table.Column<short>(type: "smallint", nullable: false, defaultValueSql: "0"),
                    revision_note = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    completed_at = table.Column<DateTimeOffset>(type: "datetimeoffset", nullable: true),
                    created_at = table.Column<DateTimeOffset>(type: "datetimeoffset", nullable: false, defaultValueSql: "TODATETIMEOFFSET(SYSUTCDATETIME(), 0)")
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_projects", x => x.id);
                    table.CheckConstraint("CK_projects_progress", "[progress] BETWEEN 0 AND 100");
                    table.CheckConstraint("CK_projects_rule_1", "([status] = N'completed' AND [completed_at] IS NOT NULL) OR ([status] <> N'completed' AND [completed_at] IS NULL)");
                    table.CheckConstraint("CK_projects_status_enum", "[status] IN (N'accepted', N'in_progress', N'awaiting_confirmation', N'changes_requested', N'completed')");
                    table.ForeignKey(
                        name: "FK_projects_service_requests_request_id",
                        column: x => x.request_id,
                        principalTable: "service_requests",
                        principalColumn: "id");
                });

            migrationBuilder.CreateTable(
                name: "quotes",
                columns: table => new
                {
                    id = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    request_id = table.Column<long>(type: "bigint", nullable: false),
                    title = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    scope = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    amount_fils = table.Column<long>(type: "bigint", nullable: false),
                    valid_until = table.Column<DateOnly>(type: "date", nullable: false),
                    status = table.Column<string>(type: "nvarchar(9)", nullable: false, defaultValueSql: "N'sent'", collation: "Latin1_General_100_BIN2"),
                    responded_at = table.Column<DateTimeOffset>(type: "datetimeoffset", nullable: true),
                    created_at = table.Column<DateTimeOffset>(type: "datetimeoffset", nullable: false, defaultValueSql: "TODATETIMEOFFSET(SYSUTCDATETIME(), 0)")
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_quotes", x => x.id);
                    table.CheckConstraint("CK_quotes_amount_fils", "[amount_fils] > 0");
                    table.CheckConstraint("CK_quotes_status_enum", "[status] IN (N'sent', N'accepted', N'declined', N'withdrawn')");
                    table.ForeignKey(
                        name: "FK_quotes_service_requests_request_id",
                        column: x => x.request_id,
                        principalTable: "service_requests",
                        principalColumn: "id");
                });

            migrationBuilder.CreateTable(
                name: "design_versions",
                columns: table => new
                {
                    id = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    project_id = table.Column<long>(type: "bigint", nullable: false),
                    asset_id = table.Column<long>(type: "bigint", nullable: false),
                    version_no = table.Column<int>(type: "int", nullable: false),
                    note = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    for_fabrication = table.Column<bool>(type: "bit", nullable: false, defaultValue: false),
                    review_status = table.Column<string>(type: "nvarchar(17)", nullable: false, defaultValueSql: "N'awaiting_review'", collation: "Latin1_General_100_BIN2"),
                    reviewed_at = table.Column<DateTimeOffset>(type: "datetimeoffset", nullable: true),
                    manufacturing_at = table.Column<DateTimeOffset>(type: "datetimeoffset", nullable: true),
                    created_at = table.Column<DateTimeOffset>(type: "datetimeoffset", nullable: false, defaultValueSql: "TODATETIMEOFFSET(SYSUTCDATETIME(), 0)")
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_design_versions", x => x.id);
                    table.CheckConstraint("CK_design_versions_review_status_enum", "[review_status] IN (N'awaiting_review', N'approved', N'changes_requested')");
                    table.CheckConstraint("CK_design_versions_rule_1", "[manufacturing_at] IS NULL OR ([for_fabrication] = 1 AND [review_status] = N'approved')");
                    table.CheckConstraint("CK_design_versions_version_no", "[version_no] > 0");
                    table.ForeignKey(
                        name: "FK_design_versions_assets_asset_id",
                        column: x => x.asset_id,
                        principalTable: "assets",
                        principalColumn: "id");
                    table.ForeignKey(
                        name: "FK_design_versions_projects_project_id",
                        column: x => x.project_id,
                        principalTable: "projects",
                        principalColumn: "id");
                });

            migrationBuilder.CreateTable(
                name: "milestones",
                columns: table => new
                {
                    id = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    project_id = table.Column<long>(type: "bigint", nullable: false),
                    title = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    due_on = table.Column<DateOnly>(type: "date", nullable: false),
                    completed_at = table.Column<DateTimeOffset>(type: "datetimeoffset", nullable: true),
                    created_at = table.Column<DateTimeOffset>(type: "datetimeoffset", nullable: false, defaultValueSql: "TODATETIMEOFFSET(SYSUTCDATETIME(), 0)")
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_milestones", x => x.id);
                    table.ForeignKey(
                        name: "FK_milestones_projects_project_id",
                        column: x => x.project_id,
                        principalTable: "projects",
                        principalColumn: "id");
                });

            migrationBuilder.CreateTable(
                name: "notifications",
                columns: table => new
                {
                    id = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    recipient_id = table.Column<long>(type: "bigint", nullable: true),
                    request_id = table.Column<long>(type: "bigint", nullable: true),
                    project_id = table.Column<long>(type: "bigint", nullable: true),
                    recipient_role = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    event_type = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    title = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    body = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    created_at = table.Column<DateTimeOffset>(type: "datetimeoffset", nullable: false, defaultValueSql: "TODATETIMEOFFSET(SYSUTCDATETIME(), 0)")
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_notifications", x => x.id);
                    table.CheckConstraint("CK_notifications_rule_1", "([recipient_id] IS NULL AND [recipient_role] IS NOT NULL) OR ([recipient_id] IS NOT NULL AND [recipient_role] IS NULL)");
                    table.ForeignKey(
                        name: "FK_notifications_projects_project_id",
                        column: x => x.project_id,
                        principalTable: "projects",
                        principalColumn: "id");
                    table.ForeignKey(
                        name: "FK_notifications_service_requests_request_id",
                        column: x => x.request_id,
                        principalTable: "service_requests",
                        principalColumn: "id");
                    table.ForeignKey(
                        name: "FK_notifications_users_recipient_id",
                        column: x => x.recipient_id,
                        principalTable: "users",
                        principalColumn: "id");
                });

            migrationBuilder.CreateTable(
                name: "project_notes",
                columns: table => new
                {
                    id = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    project_id = table.Column<long>(type: "bigint", nullable: false),
                    author_id = table.Column<long>(type: "bigint", nullable: false),
                    body = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    created_at = table.Column<DateTimeOffset>(type: "datetimeoffset", nullable: false, defaultValueSql: "TODATETIMEOFFSET(SYSUTCDATETIME(), 0)")
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_project_notes", x => x.id);
                    table.ForeignKey(
                        name: "FK_project_notes_projects_project_id",
                        column: x => x.project_id,
                        principalTable: "projects",
                        principalColumn: "id");
                    table.ForeignKey(
                        name: "FK_project_notes_users_author_id",
                        column: x => x.author_id,
                        principalTable: "users",
                        principalColumn: "id");
                });

            migrationBuilder.CreateTable(
                name: "project_receipts",
                columns: table => new
                {
                    id = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    project_id = table.Column<long>(type: "bigint", nullable: false),
                    recorded_by = table.Column<long>(type: "bigint", nullable: false),
                    amount_fils = table.Column<long>(type: "bigint", nullable: false),
                    note = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    received_on = table.Column<DateOnly>(type: "date", nullable: false),
                    voided_at = table.Column<DateTimeOffset>(type: "datetimeoffset", nullable: true),
                    created_at = table.Column<DateTimeOffset>(type: "datetimeoffset", nullable: false, defaultValueSql: "TODATETIMEOFFSET(SYSUTCDATETIME(), 0)")
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_project_receipts", x => x.id);
                    table.CheckConstraint("CK_project_receipts_amount_fils", "[amount_fils] > 0");
                    table.ForeignKey(
                        name: "FK_project_receipts_projects_project_id",
                        column: x => x.project_id,
                        principalTable: "projects",
                        principalColumn: "id");
                    table.ForeignKey(
                        name: "FK_project_receipts_users_recorded_by",
                        column: x => x.recorded_by,
                        principalTable: "users",
                        principalColumn: "id");
                });

            migrationBuilder.CreateTable(
                name: "reviews",
                columns: table => new
                {
                    id = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    project_id = table.Column<long>(type: "bigint", nullable: false),
                    author_id = table.Column<long>(type: "bigint", nullable: false),
                    rating = table.Column<short>(type: "smallint", nullable: false),
                    body = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    status = table.Column<string>(type: "nvarchar(9)", nullable: false, defaultValueSql: "N'published'", collation: "Latin1_General_100_BIN2"),
                    created_at = table.Column<DateTimeOffset>(type: "datetimeoffset", nullable: false, defaultValueSql: "TODATETIMEOFFSET(SYSUTCDATETIME(), 0)")
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_reviews", x => x.id);
                    table.CheckConstraint("CK_reviews_rating", "[rating] BETWEEN 1 AND 5");
                    table.CheckConstraint("CK_reviews_status_enum", "[status] IN (N'published', N'hidden', N'rejected')");
                    table.ForeignKey(
                        name: "FK_reviews_projects_project_id",
                        column: x => x.project_id,
                        principalTable: "projects",
                        principalColumn: "id");
                    table.ForeignKey(
                        name: "FK_reviews_users_author_id",
                        column: x => x.author_id,
                        principalTable: "users",
                        principalColumn: "id");
                });

            migrationBuilder.CreateTable(
                name: "stripe_project_payments",
                columns: table => new
                {
                    id = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    quote_id = table.Column<long>(type: "bigint", nullable: false),
                    payer_id = table.Column<long>(type: "bigint", nullable: false),
                    checkout_session_id = table.Column<string>(type: "nvarchar(450)", nullable: false),
                    mode = table.Column<string>(type: "nvarchar(4)", nullable: false, defaultValueSql: "N'test'", collation: "Latin1_General_100_BIN2"),
                    status = table.Column<string>(type: "nvarchar(7)", nullable: false, defaultValueSql: "N'open'", collation: "Latin1_General_100_BIN2"),
                    quote_amount_fils = table.Column<long>(type: "bigint", nullable: false),
                    charge_minor_units = table.Column<long>(type: "bigint", nullable: false),
                    charge_currency = table.Column<string>(type: "varchar(3)", nullable: false),
                    verified_at = table.Column<DateTimeOffset>(type: "datetimeoffset", nullable: true),
                    created_at = table.Column<DateTimeOffset>(type: "datetimeoffset", nullable: false, defaultValueSql: "TODATETIMEOFFSET(SYSUTCDATETIME(), 0)")
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_stripe_project_payments", x => x.id);
                    table.CheckConstraint("CK_stripe_project_payments_charge_currency", "DATALENGTH([charge_currency]) = 3 AND [charge_currency] COLLATE Latin1_General_100_BIN2 LIKE '[A-Z][A-Z][A-Z]'");
                    table.CheckConstraint("CK_stripe_project_payments_charge_minor_units", "[charge_minor_units] > 0");
                    table.CheckConstraint("CK_stripe_project_payments_mode_enum", "[mode] IN (N'test', N'live')");
                    table.CheckConstraint("CK_stripe_project_payments_quote_amount_fils", "[quote_amount_fils] >= 0");
                    table.CheckConstraint("CK_stripe_project_payments_rule_1", "[status] <> N'paid' OR [verified_at] IS NOT NULL");
                    table.CheckConstraint("CK_stripe_project_payments_status_enum", "[status] IN (N'open', N'paid', N'expired', N'failed')");
                    table.ForeignKey(
                        name: "FK_stripe_project_payments_quotes_quote_id",
                        column: x => x.quote_id,
                        principalTable: "quotes",
                        principalColumn: "id");
                    table.ForeignKey(
                        name: "FK_stripe_project_payments_users_payer_id",
                        column: x => x.payer_id,
                        principalTable: "users",
                        principalColumn: "id");
                });

            migrationBuilder.CreateTable(
                name: "notification_reads",
                columns: table => new
                {
                    id = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    notification_id = table.Column<long>(type: "bigint", nullable: false),
                    user_id = table.Column<long>(type: "bigint", nullable: false),
                    read_at = table.Column<DateTimeOffset>(type: "datetimeoffset", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_notification_reads", x => x.id);
                    table.ForeignKey(
                        name: "FK_notification_reads_notifications_notification_id",
                        column: x => x.notification_id,
                        principalTable: "notifications",
                        principalColumn: "id");
                    table.ForeignKey(
                        name: "FK_notification_reads_users_user_id",
                        column: x => x.user_id,
                        principalTable: "users",
                        principalColumn: "id");
                });

            migrationBuilder.CreateIndex(
                name: "IX_appointments_proposed_by",
                table: "appointments",
                column: "proposed_by");

            migrationBuilder.CreateIndex(
                name: "IX_appointments_request_id",
                table: "appointments",
                column: "request_id");

            migrationBuilder.CreateIndex(
                name: "IX_assets_storage_key",
                table: "assets",
                column: "storage_key",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_assets_uploaded_by",
                table: "assets",
                column: "uploaded_by");

            migrationBuilder.CreateIndex(
                name: "IX_conversations_homeowner_id_profile_id",
                table: "conversations",
                columns: new[] { "homeowner_id", "profile_id" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_conversations_profile_id",
                table: "conversations",
                column: "profile_id");

            migrationBuilder.CreateIndex(
                name: "IX_design_versions_asset_id",
                table: "design_versions",
                column: "asset_id");

            migrationBuilder.CreateIndex(
                name: "IX_design_versions_project_id_version_no",
                table: "design_versions",
                columns: new[] { "project_id", "version_no" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_expenses_room_id",
                table: "expenses",
                column: "room_id");

            migrationBuilder.CreateIndex(
                name: "IX_furniture_products_image_asset_id",
                table: "furniture_products",
                column: "image_asset_id");

            migrationBuilder.CreateIndex(
                name: "IX_messages_attachment_asset_id",
                table: "messages",
                column: "attachment_asset_id");

            migrationBuilder.CreateIndex(
                name: "IX_messages_conversation_id",
                table: "messages",
                column: "conversation_id");

            migrationBuilder.CreateIndex(
                name: "IX_messages_sender_id",
                table: "messages",
                column: "sender_id");

            migrationBuilder.CreateIndex(
                name: "IX_milestones_project_id",
                table: "milestones",
                column: "project_id");

            migrationBuilder.CreateIndex(
                name: "IX_newsletter_subscriptions_email",
                table: "newsletter_subscriptions",
                column: "email",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_notification_reads_notification_id_user_id",
                table: "notification_reads",
                columns: new[] { "notification_id", "user_id" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_notification_reads_user_id",
                table: "notification_reads",
                column: "user_id");

            migrationBuilder.CreateIndex(
                name: "IX_notifications_project_id",
                table: "notifications",
                column: "project_id");

            migrationBuilder.CreateIndex(
                name: "IX_notifications_recipient_id_created_at",
                table: "notifications",
                columns: new[] { "recipient_id", "created_at" });

            migrationBuilder.CreateIndex(
                name: "IX_notifications_request_id",
                table: "notifications",
                column: "request_id");

            migrationBuilder.CreateIndex(
                name: "IX_plans_code",
                table: "plans",
                column: "code",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_portfolio_items_asset_id",
                table: "portfolio_items",
                column: "asset_id");

            migrationBuilder.CreateIndex(
                name: "IX_portfolio_items_profile_id_position",
                table: "portfolio_items",
                columns: new[] { "profile_id", "position" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_professional_profiles_portrait_asset_id",
                table: "professional_profiles",
                column: "portrait_asset_id");

            migrationBuilder.CreateIndex(
                name: "IX_professional_profiles_status_city",
                table: "professional_profiles",
                columns: new[] { "status", "city" });

            migrationBuilder.CreateIndex(
                name: "IX_professional_profiles_user_id",
                table: "professional_profiles",
                column: "user_id",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_project_notes_author_id",
                table: "project_notes",
                column: "author_id");

            migrationBuilder.CreateIndex(
                name: "IX_project_notes_project_id",
                table: "project_notes",
                column: "project_id");

            migrationBuilder.CreateIndex(
                name: "IX_project_receipts_project_id",
                table: "project_receipts",
                column: "project_id");

            migrationBuilder.CreateIndex(
                name: "IX_project_receipts_recorded_by",
                table: "project_receipts",
                column: "recorded_by");

            migrationBuilder.CreateIndex(
                name: "IX_projects_request_id",
                table: "projects",
                column: "request_id",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_quotes_request_id_status",
                table: "quotes",
                columns: new[] { "request_id", "status" });

            migrationBuilder.CreateIndex(
                name: "IX_reuse_listings_owner_id",
                table: "reuse_listings",
                column: "owner_id");

            migrationBuilder.CreateIndex(
                name: "IX_reuse_listings_photo_asset_id",
                table: "reuse_listings",
                column: "photo_asset_id");

            migrationBuilder.CreateIndex(
                name: "IX_reuse_listings_status_city",
                table: "reuse_listings",
                columns: new[] { "status", "city" });

            migrationBuilder.CreateIndex(
                name: "IX_reuse_requests_listing_id",
                table: "reuse_requests",
                column: "listing_id");

            migrationBuilder.CreateIndex(
                name: "IX_reuse_requests_requester_id",
                table: "reuse_requests",
                column: "requester_id");

            migrationBuilder.CreateIndex(
                name: "IX_reviews_author_id",
                table: "reviews",
                column: "author_id");

            migrationBuilder.CreateIndex(
                name: "IX_reviews_project_id",
                table: "reviews",
                column: "project_id",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_rooms_owner_id",
                table: "rooms",
                column: "owner_id");

            migrationBuilder.CreateIndex(
                name: "IX_rooms_photo_asset_id",
                table: "rooms",
                column: "photo_asset_id");

            migrationBuilder.CreateIndex(
                name: "IX_saved_designs_room_id",
                table: "saved_designs",
                column: "room_id");

            migrationBuilder.CreateIndex(
                name: "IX_service_formats_service_id_format",
                table: "service_formats",
                columns: new[] { "service_id", "format" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_service_requests_customer_id_created_at",
                table: "service_requests",
                columns: new[] { "customer_id", "created_at" });

            migrationBuilder.CreateIndex(
                name: "IX_service_requests_room_id",
                table: "service_requests",
                column: "room_id");

            migrationBuilder.CreateIndex(
                name: "IX_service_requests_service_format_id",
                table: "service_requests",
                column: "service_format_id");

            migrationBuilder.CreateIndex(
                name: "IX_services_profile_id_name",
                table: "services",
                columns: new[] { "profile_id", "name" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_site_content_author_id",
                table: "site_content",
                column: "author_id");

            migrationBuilder.CreateIndex(
                name: "IX_stripe_project_payments_checkout_session_id",
                table: "stripe_project_payments",
                column: "checkout_session_id",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_stripe_project_payments_payer_id",
                table: "stripe_project_payments",
                column: "payer_id");

            migrationBuilder.CreateIndex(
                name: "IX_stripe_project_payments_quote_id",
                table: "stripe_project_payments",
                column: "quote_id");

            migrationBuilder.CreateIndex(
                name: "IX_subscription_invoices_external_invoice_id",
                table: "subscription_invoices",
                column: "external_invoice_id",
                unique: true,
                filter: "[external_invoice_id] IS NOT NULL");

            migrationBuilder.CreateIndex(
                name: "IX_subscription_invoices_subscription_id",
                table: "subscription_invoices",
                column: "subscription_id");

            migrationBuilder.CreateIndex(
                name: "IX_subscriptions_external_subscription_id",
                table: "subscriptions",
                column: "external_subscription_id",
                unique: true,
                filter: "[external_subscription_id] IS NOT NULL");

            migrationBuilder.CreateIndex(
                name: "IX_subscriptions_plan_id",
                table: "subscriptions",
                column: "plan_id");

            migrationBuilder.CreateIndex(
                name: "IX_subscriptions_user_id",
                table: "subscriptions",
                column: "user_id");

            migrationBuilder.CreateIndex(
                name: "IX_support_tickets_owner_id",
                table: "support_tickets",
                column: "owner_id");

            migrationBuilder.CreateIndex(
                name: "IX_user_settings_user_id",
                table: "user_settings",
                column: "user_id",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_users_email",
                table: "users",
                column: "email",
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "appointments");

            migrationBuilder.DropTable(
                name: "design_versions");

            migrationBuilder.DropTable(
                name: "expenses");

            migrationBuilder.DropTable(
                name: "furniture_products");

            migrationBuilder.DropTable(
                name: "messages");

            migrationBuilder.DropTable(
                name: "milestones");

            migrationBuilder.DropTable(
                name: "newsletter_subscriptions");

            migrationBuilder.DropTable(
                name: "notification_reads");

            migrationBuilder.DropTable(
                name: "portfolio_items");

            migrationBuilder.DropTable(
                name: "project_notes");

            migrationBuilder.DropTable(
                name: "project_receipts");

            migrationBuilder.DropTable(
                name: "reuse_requests");

            migrationBuilder.DropTable(
                name: "reviews");

            migrationBuilder.DropTable(
                name: "saved_designs");

            migrationBuilder.DropTable(
                name: "site_content");

            migrationBuilder.DropTable(
                name: "stripe_project_payments");

            migrationBuilder.DropTable(
                name: "subscription_invoices");

            migrationBuilder.DropTable(
                name: "support_tickets");

            migrationBuilder.DropTable(
                name: "user_settings");

            migrationBuilder.DropTable(
                name: "conversations");

            migrationBuilder.DropTable(
                name: "notifications");

            migrationBuilder.DropTable(
                name: "reuse_listings");

            migrationBuilder.DropTable(
                name: "quotes");

            migrationBuilder.DropTable(
                name: "subscriptions");

            migrationBuilder.DropTable(
                name: "projects");

            migrationBuilder.DropTable(
                name: "plans");

            migrationBuilder.DropTable(
                name: "service_requests");

            migrationBuilder.DropTable(
                name: "rooms");

            migrationBuilder.DropTable(
                name: "service_formats");

            migrationBuilder.DropTable(
                name: "services");

            migrationBuilder.DropTable(
                name: "professional_profiles");

            migrationBuilder.DropTable(
                name: "assets");

            migrationBuilder.DropTable(
                name: "users");
        }
    }
}
