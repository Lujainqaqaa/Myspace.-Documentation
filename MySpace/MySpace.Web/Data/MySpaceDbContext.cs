// Generated from docs/database/database-data.js by generate-model.cjs.
using Microsoft.EntityFrameworkCore;
using MySpace.Web.Models;

namespace MySpace.Web.Data;

public sealed class MySpaceDbContext(DbContextOptions<MySpaceDbContext> options) : DbContext(options)
{
    public DbSet<User> Users => Set<User>();
    public DbSet<UserSettings> UserSettings => Set<UserSettings>();
    public DbSet<Asset> Assets => Set<Asset>();
    public DbSet<ProfessionalProfile> ProfessionalProfiles => Set<ProfessionalProfile>();
    public DbSet<PortfolioItem> PortfolioItems => Set<PortfolioItem>();
    public DbSet<Service> Services => Set<Service>();
    public DbSet<ServiceFormat> ServiceFormats => Set<ServiceFormat>();
    public DbSet<Room> Rooms => Set<Room>();
    public DbSet<SavedDesign> SavedDesigns => Set<SavedDesign>();
    public DbSet<Expense> Expenses => Set<Expense>();
    public DbSet<FurnitureProduct> FurnitureProducts => Set<FurnitureProduct>();
    public DbSet<ServiceRequest> ServiceRequests => Set<ServiceRequest>();
    public DbSet<Appointment> Appointments => Set<Appointment>();
    public DbSet<Project> Projects => Set<Project>();
    public DbSet<Quote> Quotes => Set<Quote>();
    public DbSet<Milestone> Milestones => Set<Milestone>();
    public DbSet<ProjectNote> ProjectNotes => Set<ProjectNote>();
    public DbSet<DesignVersion> DesignVersions => Set<DesignVersion>();
    public DbSet<Review> Reviews => Set<Review>();
    public DbSet<Plan> Plans => Set<Plan>();
    public DbSet<Subscription> Subscriptions => Set<Subscription>();
    public DbSet<SubscriptionInvoice> SubscriptionInvoices => Set<SubscriptionInvoice>();
    public DbSet<ProjectReceipt> ProjectReceipts => Set<ProjectReceipt>();
    public DbSet<StripeProjectPayment> StripeProjectPayments => Set<StripeProjectPayment>();
    public DbSet<ReuseListing> ReuseListings => Set<ReuseListing>();
    public DbSet<ReuseRequest> ReuseRequests => Set<ReuseRequest>();
    public DbSet<Conversation> Conversations => Set<Conversation>();
    public DbSet<Message> Messages => Set<Message>();
    public DbSet<Notification> Notifications => Set<Notification>();
    public DbSet<NotificationRead> NotificationReads => Set<NotificationRead>();
    public DbSet<SupportTicket> SupportTickets => Set<SupportTicket>();
    public DbSet<SiteContent> SiteContent => Set<SiteContent>();
    public DbSet<NewsletterSubscription> NewsletterSubscriptions => Set<NewsletterSubscription>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        WorkspaceRecordModel.Configure(modelBuilder);

        modelBuilder.Entity<User>(e =>
        {
            e.ToTable("users", table =>
            {
                table.HasCheckConstraint("CK_users_email", "[email] COLLATE Latin1_General_100_BIN2 = LOWER([email]) COLLATE Latin1_General_100_BIN2");
                table.HasCheckConstraint("CK_users_role_enum", "[role] IN (N'homeowner', N'designer', N'provider', N'admin', N'moderator', N'support')");
                table.HasCheckConstraint("CK_users_status_enum", "[status] IN (N'active', N'suspended')");
            });
            e.HasKey(x => x.Id);
            e.Property(x => x.Id).HasColumnName("id").HasColumnType("bigint").UseIdentityColumn();
            e.Property(x => x.Email).HasColumnName("email").HasColumnType("nvarchar(320)");
            e.Property(x => x.DisplayName).HasColumnName("display_name").HasColumnType("nvarchar(max)");
            e.Property(x => x.PasswordHash).HasColumnName("password_hash").HasColumnType("nvarchar(max)");
            e.Property(x => x.Role).HasColumnName("role").HasColumnType("nvarchar(9)").UseCollation("Latin1_General_100_BIN2");
            e.Property(x => x.Status).HasColumnName("status").HasColumnType("nvarchar(9)").UseCollation("Latin1_General_100_BIN2").HasDefaultValueSql("N'active'");
            e.Property(x => x.City).HasColumnName("city").HasColumnType("nvarchar(max)");
            e.Property(x => x.Phone).HasColumnName("phone").HasColumnType("nvarchar(max)");
            e.Property(x => x.CreatedAt).HasColumnName("created_at").HasColumnType("datetimeoffset").HasDefaultValueSql("TODATETIMEOFFSET(SYSUTCDATETIME(), 0)");
            e.HasIndex(x => x.Email).IsUnique();
        });

        modelBuilder.Entity<UserSettings>(e =>
        {
            e.ToTable("user_settings", table =>
            {
                table.HasCheckConstraint("CK_user_settings_preferences_json", "ISJSON([preferences]) = 1");
            });
            e.HasKey(x => x.Id);
            e.Property(x => x.Id).HasColumnName("id").HasColumnType("bigint").UseIdentityColumn();
            e.Property(x => x.UserId).HasColumnName("user_id").HasColumnType("bigint");
            e.Property(x => x.Preferences).HasColumnName("preferences").HasColumnType("nvarchar(max)").HasDefaultValueSql("N'{}'");
            e.Property(x => x.UpdatedAt).HasColumnName("updated_at").HasColumnType("datetimeoffset");
            e.HasIndex(x => x.UserId).IsUnique();
            e.HasOne<User>().WithOne().HasForeignKey<UserSettings>(x => x.UserId).OnDelete(DeleteBehavior.NoAction);
        });

        modelBuilder.Entity<Asset>(e =>
        {
            e.ToTable("assets", table =>
            {
                table.HasCheckConstraint("CK_assets_size_bytes", "[size_bytes] > 0");
            });
            e.HasKey(x => x.Id);
            e.Property(x => x.Id).HasColumnName("id").HasColumnType("bigint").UseIdentityColumn();
            e.Property(x => x.UploadedBy).HasColumnName("uploaded_by").HasColumnType("bigint");
            e.Property(x => x.StorageKey).HasColumnName("storage_key").HasColumnType("nvarchar(450)");
            e.Property(x => x.FileName).HasColumnName("file_name").HasColumnType("nvarchar(max)");
            e.Property(x => x.ContentType).HasColumnName("content_type").HasColumnType("nvarchar(max)");
            e.Property(x => x.SizeBytes).HasColumnName("size_bytes").HasColumnType("bigint");
            e.Property(x => x.CreatedAt).HasColumnName("created_at").HasColumnType("datetimeoffset").HasDefaultValueSql("TODATETIMEOFFSET(SYSUTCDATETIME(), 0)");
            e.HasIndex(x => x.StorageKey).IsUnique();
            e.HasOne<User>().WithMany().HasForeignKey(x => x.UploadedBy).OnDelete(DeleteBehavior.NoAction);
        });

        modelBuilder.Entity<ProfessionalProfile>(e =>
        {
            e.ToTable("professional_profiles", table =>
            {
                table.HasCheckConstraint("CK_professional_profiles_starting_price_fils", "[starting_price_fils] >= 0");
                table.HasCheckConstraint("CK_professional_profiles_status_enum", "[status] IN (N'draft', N'pending_review', N'approved', N'rejected')");
            });
            e.HasKey(x => x.Id);
            e.Property(x => x.Id).HasColumnName("id").HasColumnType("bigint").UseIdentityColumn();
            e.Property(x => x.UserId).HasColumnName("user_id").HasColumnType("bigint");
            e.Property(x => x.PortraitAssetId).HasColumnName("portrait_asset_id").HasColumnType("bigint");
            e.Property(x => x.StudioName).HasColumnName("studio_name").HasColumnType("nvarchar(max)");
            e.Property(x => x.Specialty).HasColumnName("specialty").HasColumnType("nvarchar(max)");
            e.Property(x => x.City).HasColumnName("city").HasColumnType("nvarchar(450)");
            e.Property(x => x.Bio).HasColumnName("bio").HasColumnType("nvarchar(max)");
            e.Property(x => x.StartingPriceFils).HasColumnName("starting_price_fils").HasColumnType("bigint");
            e.Property(x => x.Availability).HasColumnName("availability").HasColumnType("nvarchar(max)");
            e.Property(x => x.Status).HasColumnName("status").HasColumnType("nvarchar(14)").UseCollation("Latin1_General_100_BIN2").HasDefaultValueSql("N'draft'");
            e.Property(x => x.ReviewedAt).HasColumnName("reviewed_at").HasColumnType("datetimeoffset");
            e.Property(x => x.CreatedAt).HasColumnName("created_at").HasColumnType("datetimeoffset").HasDefaultValueSql("TODATETIMEOFFSET(SYSUTCDATETIME(), 0)");
            e.HasIndex(x => new { x.Status, x.City });
            e.HasIndex(x => x.UserId).IsUnique();
            e.HasOne<User>().WithOne().HasForeignKey<ProfessionalProfile>(x => x.UserId).OnDelete(DeleteBehavior.NoAction);
            e.HasOne<Asset>().WithMany().HasForeignKey(x => x.PortraitAssetId).OnDelete(DeleteBehavior.NoAction);
        });

        modelBuilder.Entity<PortfolioItem>(e =>
        {
            e.ToTable("portfolio_items", table =>
            {
                table.HasCheckConstraint("CK_portfolio_items_position", "[position] >= 0");
            });
            e.HasKey(x => x.Id);
            e.Property(x => x.Id).HasColumnName("id").HasColumnType("bigint").UseIdentityColumn();
            e.Property(x => x.ProfileId).HasColumnName("profile_id").HasColumnType("bigint");
            e.Property(x => x.AssetId).HasColumnName("asset_id").HasColumnType("bigint");
            e.Property(x => x.Caption).HasColumnName("caption").HasColumnType("nvarchar(max)");
            e.Property(x => x.Position).HasColumnName("position").HasColumnType("int");
            e.HasIndex(x => new { x.ProfileId, x.Position }).IsUnique();
            e.HasOne<ProfessionalProfile>().WithMany().HasForeignKey(x => x.ProfileId).OnDelete(DeleteBehavior.NoAction);
            e.HasOne<Asset>().WithMany().HasForeignKey(x => x.AssetId).OnDelete(DeleteBehavior.NoAction);
        });

        modelBuilder.Entity<Service>(e =>
        {
            e.ToTable("services");
            e.HasKey(x => x.Id);
            e.Property(x => x.Id).HasColumnName("id").HasColumnType("bigint").UseIdentityColumn();
            e.Property(x => x.ProfileId).HasColumnName("profile_id").HasColumnType("bigint");
            e.Property(x => x.Name).HasColumnName("name").HasColumnType("nvarchar(450)");
            e.Property(x => x.Description).HasColumnName("description").HasColumnType("nvarchar(max)");
            e.Property(x => x.Active).HasColumnName("active").HasColumnType("bit").HasDefaultValue(true);
            e.Property(x => x.CreatedAt).HasColumnName("created_at").HasColumnType("datetimeoffset").HasDefaultValueSql("TODATETIMEOFFSET(SYSUTCDATETIME(), 0)");
            e.HasIndex(x => new { x.ProfileId, x.Name }).IsUnique();
            e.HasOne<ProfessionalProfile>().WithMany().HasForeignKey(x => x.ProfileId).OnDelete(DeleteBehavior.NoAction);
        });

        modelBuilder.Entity<ServiceFormat>(e =>
        {
            e.ToTable("service_formats", table =>
            {
                table.HasCheckConstraint("CK_service_formats_format_enum", "[format] IN (N'remote', N'visit', N'supervision')");
            });
            e.HasKey(x => x.Id);
            e.Property(x => x.Id).HasColumnName("id").HasColumnType("bigint").UseIdentityColumn();
            e.Property(x => x.ServiceId).HasColumnName("service_id").HasColumnType("bigint");
            e.Property(x => x.Format).HasColumnName("format").HasColumnType("nvarchar(11)").UseCollation("Latin1_General_100_BIN2");
            e.HasIndex(x => new { x.ServiceId, x.Format }).IsUnique();
            e.HasOne<Service>().WithMany().HasForeignKey(x => x.ServiceId).OnDelete(DeleteBehavior.NoAction);
        });

        modelBuilder.Entity<Room>(e =>
        {
            e.ToTable("rooms", table =>
            {
                table.HasCheckConstraint("CK_rooms_width_m", "[width_m] > 0");
                table.HasCheckConstraint("CK_rooms_length_m", "[length_m] > 0");
                table.HasCheckConstraint("CK_rooms_height_m", "[height_m] > 0");
                table.HasCheckConstraint("CK_rooms_budget_fils", "[budget_fils] >= 0");
                table.HasCheckConstraint("CK_rooms_design_preferences_json", "ISJSON([design_preferences]) = 1");
            });
            e.HasKey(x => x.Id);
            e.Property(x => x.Id).HasColumnName("id").HasColumnType("bigint").UseIdentityColumn();
            e.Property(x => x.OwnerId).HasColumnName("owner_id").HasColumnType("bigint");
            e.Property(x => x.PhotoAssetId).HasColumnName("photo_asset_id").HasColumnType("bigint");
            e.Property(x => x.Name).HasColumnName("name").HasColumnType("nvarchar(max)");
            e.Property(x => x.RoomType).HasColumnName("room_type").HasColumnType("nvarchar(max)");
            e.Property(x => x.WidthM).HasColumnName("width_m").HasColumnType("decimal(6,2)");
            e.Property(x => x.LengthM).HasColumnName("length_m").HasColumnType("decimal(6,2)");
            e.Property(x => x.HeightM).HasColumnName("height_m").HasColumnType("decimal(6,2)");
            e.Property(x => x.BudgetFils).HasColumnName("budget_fils").HasColumnType("bigint");
            e.Property(x => x.DesignPreferences).HasColumnName("design_preferences").HasColumnType("nvarchar(max)").HasDefaultValueSql("N'{}'");
            e.Property(x => x.CreatedAt).HasColumnName("created_at").HasColumnType("datetimeoffset").HasDefaultValueSql("TODATETIMEOFFSET(SYSUTCDATETIME(), 0)");
            e.HasIndex(x => x.OwnerId);
            e.HasOne<User>().WithMany().HasForeignKey(x => x.OwnerId).OnDelete(DeleteBehavior.NoAction);
            e.HasOne<Asset>().WithMany().HasForeignKey(x => x.PhotoAssetId).OnDelete(DeleteBehavior.NoAction);
        });

        modelBuilder.Entity<SavedDesign>(e =>
        {
            e.ToTable("saved_designs", table =>
            {
                table.HasCheckConstraint("CK_saved_designs_variant", "[variant] >= 0");
                table.HasCheckConstraint("CK_saved_designs_suggestions_json", "ISJSON([suggestions]) = 1");
            });
            e.HasKey(x => x.Id);
            e.Property(x => x.Id).HasColumnName("id").HasColumnType("bigint").UseIdentityColumn();
            e.Property(x => x.RoomId).HasColumnName("room_id").HasColumnType("bigint");
            e.Property(x => x.Name).HasColumnName("name").HasColumnType("nvarchar(max)");
            e.Property(x => x.Style).HasColumnName("style").HasColumnType("nvarchar(max)");
            e.Property(x => x.Variant).HasColumnName("variant").HasColumnType("int");
            e.Property(x => x.Suggestions).HasColumnName("suggestions").HasColumnType("nvarchar(max)").HasDefaultValueSql("N'[]'");
            e.Property(x => x.CreatedAt).HasColumnName("created_at").HasColumnType("datetimeoffset").HasDefaultValueSql("TODATETIMEOFFSET(SYSUTCDATETIME(), 0)");
            e.HasOne<Room>().WithMany().HasForeignKey(x => x.RoomId).OnDelete(DeleteBehavior.NoAction);
        });

        modelBuilder.Entity<Expense>(e =>
        {
            e.ToTable("expenses", table =>
            {
                table.HasCheckConstraint("CK_expenses_planned_fils", "[planned_fils] >= 0");
                table.HasCheckConstraint("CK_expenses_actual_fils", "[actual_fils] >= 0");
            });
            e.HasKey(x => x.Id);
            e.Property(x => x.Id).HasColumnName("id").HasColumnType("bigint").UseIdentityColumn();
            e.Property(x => x.RoomId).HasColumnName("room_id").HasColumnType("bigint");
            e.Property(x => x.Name).HasColumnName("name").HasColumnType("nvarchar(max)");
            e.Property(x => x.Category).HasColumnName("category").HasColumnType("nvarchar(max)");
            e.Property(x => x.PlannedFils).HasColumnName("planned_fils").HasColumnType("bigint");
            e.Property(x => x.ActualFils).HasColumnName("actual_fils").HasColumnType("bigint");
            e.Property(x => x.ExpenseOn).HasColumnName("expense_on").HasColumnType("date");
            e.Property(x => x.CreatedAt).HasColumnName("created_at").HasColumnType("datetimeoffset").HasDefaultValueSql("TODATETIMEOFFSET(SYSUTCDATETIME(), 0)");
            e.HasOne<Room>().WithMany().HasForeignKey(x => x.RoomId).OnDelete(DeleteBehavior.NoAction);
        });

        modelBuilder.Entity<FurnitureProduct>(e =>
        {
            e.ToTable("furniture_products", table =>
            {
                table.HasCheckConstraint("CK_furniture_products_material_details_json", "ISJSON([material_details]) = 1");
                table.HasCheckConstraint("CK_furniture_products_price_fils", "[price_fils] >= 0");
            });
            e.HasKey(x => x.Id);
            e.Property(x => x.Id).HasColumnName("id").HasColumnType("bigint").UseIdentityColumn();
            e.Property(x => x.ImageAssetId).HasColumnName("image_asset_id").HasColumnType("bigint");
            e.Property(x => x.Name).HasColumnName("name").HasColumnType("nvarchar(max)");
            e.Property(x => x.Category).HasColumnName("category").HasColumnType("nvarchar(max)");
            e.Property(x => x.Retailer).HasColumnName("retailer").HasColumnType("nvarchar(max)");
            e.Property(x => x.RetailerUrl).HasColumnName("retailer_url").HasColumnType("nvarchar(max)");
            e.Property(x => x.MaterialDetails).HasColumnName("material_details").HasColumnType("nvarchar(max)").HasDefaultValueSql("N'{}'");
            e.Property(x => x.PriceFils).HasColumnName("price_fils").HasColumnType("bigint");
            e.HasOne<Asset>().WithMany().HasForeignKey(x => x.ImageAssetId).OnDelete(DeleteBehavior.NoAction);
        });

        modelBuilder.Entity<ServiceRequest>(e =>
        {
            e.ToTable("service_requests", table =>
            {
                table.HasCheckConstraint("CK_service_requests_budget_fils", "[budget_fils] >= 0");
                table.HasCheckConstraint("CK_service_requests_status_enum", "[status] IN (N'pending', N'accepted', N'rejected', N'cancelled')");
            });
            e.HasKey(x => x.Id);
            e.Property(x => x.Id).HasColumnName("id").HasColumnType("bigint").UseIdentityColumn();
            e.Property(x => x.CustomerId).HasColumnName("customer_id").HasColumnType("bigint");
            e.Property(x => x.RoomId).HasColumnName("room_id").HasColumnType("bigint");
            e.Property(x => x.ServiceFormatId).HasColumnName("service_format_id").HasColumnType("bigint");
            e.Property(x => x.Description).HasColumnName("description").HasColumnType("nvarchar(max)");
            e.Property(x => x.PreferredDate).HasColumnName("preferred_date").HasColumnType("date");
            e.Property(x => x.VisitArea).HasColumnName("visit_area").HasColumnType("nvarchar(max)");
            e.Property(x => x.BudgetFils).HasColumnName("budget_fils").HasColumnType("bigint");
            e.Property(x => x.Status).HasColumnName("status").HasColumnType("nvarchar(9)").UseCollation("Latin1_General_100_BIN2").HasDefaultValueSql("N'pending'");
            e.Property(x => x.RespondedAt).HasColumnName("responded_at").HasColumnType("datetimeoffset");
            e.Property(x => x.CreatedAt).HasColumnName("created_at").HasColumnType("datetimeoffset").HasDefaultValueSql("TODATETIMEOFFSET(SYSUTCDATETIME(), 0)");
            e.HasIndex(x => new { x.CustomerId, x.CreatedAt });
            e.HasOne<User>().WithMany().HasForeignKey(x => x.CustomerId).OnDelete(DeleteBehavior.NoAction);
            e.HasOne<Room>().WithMany().HasForeignKey(x => x.RoomId).OnDelete(DeleteBehavior.NoAction);
            e.HasOne<ServiceFormat>().WithMany().HasForeignKey(x => x.ServiceFormatId).OnDelete(DeleteBehavior.NoAction);
        });

        modelBuilder.Entity<Appointment>(e =>
        {
            e.ToTable("appointments", table =>
            {
                table.HasCheckConstraint("CK_appointments_kind_enum", "[kind] IN (N'site_visit', N'workshop_visit', N'sample_pickup')");
                table.HasCheckConstraint("CK_appointments_status_enum", "[status] IN (N'pending', N'confirmed', N'declined', N'superseded')");
            });
            e.HasKey(x => x.Id);
            e.Property(x => x.Id).HasColumnName("id").HasColumnType("bigint").UseIdentityColumn();
            e.Property(x => x.RequestId).HasColumnName("request_id").HasColumnType("bigint");
            e.Property(x => x.ProposedBy).HasColumnName("proposed_by").HasColumnType("bigint");
            e.Property(x => x.Kind).HasColumnName("kind").HasColumnType("nvarchar(14)").UseCollation("Latin1_General_100_BIN2");
            e.Property(x => x.StartsAt).HasColumnName("starts_at").HasColumnType("datetimeoffset");
            e.Property(x => x.Location).HasColumnName("location").HasColumnType("nvarchar(max)");
            e.Property(x => x.Status).HasColumnName("status").HasColumnType("nvarchar(10)").UseCollation("Latin1_General_100_BIN2").HasDefaultValueSql("N'pending'");
            e.Property(x => x.CreatedAt).HasColumnName("created_at").HasColumnType("datetimeoffset").HasDefaultValueSql("TODATETIMEOFFSET(SYSUTCDATETIME(), 0)");
            e.HasOne<ServiceRequest>().WithMany().HasForeignKey(x => x.RequestId).OnDelete(DeleteBehavior.NoAction);
            e.HasOne<User>().WithMany().HasForeignKey(x => x.ProposedBy).OnDelete(DeleteBehavior.NoAction);
        });

        modelBuilder.Entity<Project>(e =>
        {
            e.ToTable("projects", table =>
            {
                table.HasCheckConstraint("CK_projects_status_enum", "[status] IN (N'accepted', N'in_progress', N'awaiting_confirmation', N'changes_requested', N'completed')");
                table.HasCheckConstraint("CK_projects_progress", "[progress] BETWEEN 0 AND 100");
                table.HasCheckConstraint("CK_projects_rule_1", "([status] = N'completed' AND [completed_at] IS NOT NULL) OR ([status] <> N'completed' AND [completed_at] IS NULL)");
            });
            e.HasKey(x => x.Id);
            e.Property(x => x.Id).HasColumnName("id").HasColumnType("bigint").UseIdentityColumn();
            e.Property(x => x.RequestId).HasColumnName("request_id").HasColumnType("bigint");
            e.Property(x => x.Name).HasColumnName("name").HasColumnType("nvarchar(max)");
            e.Property(x => x.Status).HasColumnName("status").HasColumnType("nvarchar(21)").UseCollation("Latin1_General_100_BIN2").HasDefaultValueSql("N'accepted'");
            e.Property(x => x.Progress).HasColumnName("progress").HasColumnType("smallint").HasDefaultValueSql("0");
            e.Property(x => x.RevisionNote).HasColumnName("revision_note").HasColumnType("nvarchar(max)");
            e.Property(x => x.CompletedAt).HasColumnName("completed_at").HasColumnType("datetimeoffset");
            e.Property(x => x.CreatedAt).HasColumnName("created_at").HasColumnType("datetimeoffset").HasDefaultValueSql("TODATETIMEOFFSET(SYSUTCDATETIME(), 0)");
            e.HasIndex(x => x.RequestId).IsUnique();
            e.HasOne<ServiceRequest>().WithOne().HasForeignKey<Project>(x => x.RequestId).OnDelete(DeleteBehavior.NoAction);
        });

        modelBuilder.Entity<Quote>(e =>
        {
            e.ToTable("quotes", table =>
            {
                table.HasCheckConstraint("CK_quotes_amount_fils", "[amount_fils] > 0");
                table.HasCheckConstraint("CK_quotes_status_enum", "[status] IN (N'sent', N'accepted', N'declined', N'withdrawn')");
            });
            e.HasKey(x => x.Id);
            e.Property(x => x.Id).HasColumnName("id").HasColumnType("bigint").UseIdentityColumn();
            e.Property(x => x.RequestId).HasColumnName("request_id").HasColumnType("bigint");
            e.Property(x => x.Title).HasColumnName("title").HasColumnType("nvarchar(max)");
            e.Property(x => x.Scope).HasColumnName("scope").HasColumnType("nvarchar(max)");
            e.Property(x => x.AmountFils).HasColumnName("amount_fils").HasColumnType("bigint");
            e.Property(x => x.ValidUntil).HasColumnName("valid_until").HasColumnType("date");
            e.Property(x => x.Status).HasColumnName("status").HasColumnType("nvarchar(9)").UseCollation("Latin1_General_100_BIN2").HasDefaultValueSql("N'sent'");
            e.Property(x => x.RespondedAt).HasColumnName("responded_at").HasColumnType("datetimeoffset");
            e.Property(x => x.CreatedAt).HasColumnName("created_at").HasColumnType("datetimeoffset").HasDefaultValueSql("TODATETIMEOFFSET(SYSUTCDATETIME(), 0)");
            e.HasIndex(x => new { x.RequestId, x.Status });
            e.HasOne<ServiceRequest>().WithMany().HasForeignKey(x => x.RequestId).OnDelete(DeleteBehavior.NoAction);
        });

        modelBuilder.Entity<Milestone>(e =>
        {
            e.ToTable("milestones");
            e.HasKey(x => x.Id);
            e.Property(x => x.Id).HasColumnName("id").HasColumnType("bigint").UseIdentityColumn();
            e.Property(x => x.ProjectId).HasColumnName("project_id").HasColumnType("bigint");
            e.Property(x => x.Title).HasColumnName("title").HasColumnType("nvarchar(max)");
            e.Property(x => x.DueOn).HasColumnName("due_on").HasColumnType("date");
            e.Property(x => x.CompletedAt).HasColumnName("completed_at").HasColumnType("datetimeoffset");
            e.Property(x => x.CreatedAt).HasColumnName("created_at").HasColumnType("datetimeoffset").HasDefaultValueSql("TODATETIMEOFFSET(SYSUTCDATETIME(), 0)");
            e.HasOne<Project>().WithMany().HasForeignKey(x => x.ProjectId).OnDelete(DeleteBehavior.NoAction);
        });

        modelBuilder.Entity<ProjectNote>(e =>
        {
            e.ToTable("project_notes");
            e.HasKey(x => x.Id);
            e.Property(x => x.Id).HasColumnName("id").HasColumnType("bigint").UseIdentityColumn();
            e.Property(x => x.ProjectId).HasColumnName("project_id").HasColumnType("bigint");
            e.Property(x => x.AuthorId).HasColumnName("author_id").HasColumnType("bigint");
            e.Property(x => x.Body).HasColumnName("body").HasColumnType("nvarchar(max)");
            e.Property(x => x.CreatedAt).HasColumnName("created_at").HasColumnType("datetimeoffset").HasDefaultValueSql("TODATETIMEOFFSET(SYSUTCDATETIME(), 0)");
            e.HasOne<Project>().WithMany().HasForeignKey(x => x.ProjectId).OnDelete(DeleteBehavior.NoAction);
            e.HasOne<User>().WithMany().HasForeignKey(x => x.AuthorId).OnDelete(DeleteBehavior.NoAction);
        });

        modelBuilder.Entity<DesignVersion>(e =>
        {
            e.ToTable("design_versions", table =>
            {
                table.HasCheckConstraint("CK_design_versions_version_no", "[version_no] > 0");
                table.HasCheckConstraint("CK_design_versions_review_status_enum", "[review_status] IN (N'awaiting_review', N'approved', N'changes_requested')");
                table.HasCheckConstraint("CK_design_versions_rule_1", "[manufacturing_at] IS NULL OR ([for_fabrication] = 1 AND [review_status] = N'approved')");
            });
            e.HasKey(x => x.Id);
            e.Property(x => x.Id).HasColumnName("id").HasColumnType("bigint").UseIdentityColumn();
            e.Property(x => x.ProjectId).HasColumnName("project_id").HasColumnType("bigint");
            e.Property(x => x.AssetId).HasColumnName("asset_id").HasColumnType("bigint");
            e.Property(x => x.VersionNo).HasColumnName("version_no").HasColumnType("int");
            e.Property(x => x.Note).HasColumnName("note").HasColumnType("nvarchar(max)");
            e.Property(x => x.ForFabrication).HasColumnName("for_fabrication").HasColumnType("bit").HasDefaultValue(false);
            e.Property(x => x.ReviewStatus).HasColumnName("review_status").HasColumnType("nvarchar(17)").UseCollation("Latin1_General_100_BIN2").HasDefaultValueSql("N'awaiting_review'");
            e.Property(x => x.ReviewedAt).HasColumnName("reviewed_at").HasColumnType("datetimeoffset");
            e.Property(x => x.ManufacturingAt).HasColumnName("manufacturing_at").HasColumnType("datetimeoffset");
            e.Property(x => x.CreatedAt).HasColumnName("created_at").HasColumnType("datetimeoffset").HasDefaultValueSql("TODATETIMEOFFSET(SYSUTCDATETIME(), 0)");
            e.HasIndex(x => new { x.ProjectId, x.VersionNo }).IsUnique();
            e.HasOne<Project>().WithMany().HasForeignKey(x => x.ProjectId).OnDelete(DeleteBehavior.NoAction);
            e.HasOne<Asset>().WithMany().HasForeignKey(x => x.AssetId).OnDelete(DeleteBehavior.NoAction);
        });

        modelBuilder.Entity<Review>(e =>
        {
            e.ToTable("reviews", table =>
            {
                table.HasCheckConstraint("CK_reviews_rating", "[rating] BETWEEN 1 AND 5");
                table.HasCheckConstraint("CK_reviews_status_enum", "[status] IN (N'published', N'hidden', N'rejected')");
            });
            e.HasKey(x => x.Id);
            e.Property(x => x.Id).HasColumnName("id").HasColumnType("bigint").UseIdentityColumn();
            e.Property(x => x.ProjectId).HasColumnName("project_id").HasColumnType("bigint");
            e.Property(x => x.AuthorId).HasColumnName("author_id").HasColumnType("bigint");
            e.Property(x => x.Rating).HasColumnName("rating").HasColumnType("smallint");
            e.Property(x => x.Body).HasColumnName("body").HasColumnType("nvarchar(max)");
            e.Property(x => x.Status).HasColumnName("status").HasColumnType("nvarchar(9)").UseCollation("Latin1_General_100_BIN2").HasDefaultValueSql("N'published'");
            e.Property(x => x.CreatedAt).HasColumnName("created_at").HasColumnType("datetimeoffset").HasDefaultValueSql("TODATETIMEOFFSET(SYSUTCDATETIME(), 0)");
            e.HasIndex(x => x.ProjectId).IsUnique();
            e.HasOne<Project>().WithOne().HasForeignKey<Review>(x => x.ProjectId).OnDelete(DeleteBehavior.NoAction);
            e.HasOne<User>().WithMany().HasForeignKey(x => x.AuthorId).OnDelete(DeleteBehavior.NoAction);
        });

        modelBuilder.Entity<Plan>(e =>
        {
            e.ToTable("plans", table =>
            {
                table.HasCheckConstraint("CK_plans_monthly_fils", "[monthly_fils] >= 0");
                table.HasCheckConstraint("CK_plans_portfolio_limit", "[portfolio_limit] >= 0");
                table.HasCheckConstraint("CK_plans_features_json", "ISJSON([features]) = 1");
            });
            e.HasKey(x => x.Id);
            e.Property(x => x.Id).HasColumnName("id").HasColumnType("bigint").UseIdentityColumn();
            e.Property(x => x.Code).HasColumnName("code").HasColumnType("nvarchar(450)");
            e.Property(x => x.Name).HasColumnName("name").HasColumnType("nvarchar(max)");
            e.Property(x => x.MonthlyFils).HasColumnName("monthly_fils").HasColumnType("bigint");
            e.Property(x => x.PortfolioLimit).HasColumnName("portfolio_limit").HasColumnType("smallint");
            e.Property(x => x.Features).HasColumnName("features").HasColumnType("nvarchar(max)").HasDefaultValueSql("N'[]'");
            e.HasIndex(x => x.Code).IsUnique();
        });

        modelBuilder.Entity<Subscription>(e =>
        {
            e.ToTable("subscriptions", table =>
            {
                table.HasCheckConstraint("CK_subscriptions_cycle_enum", "[cycle] IN (N'monthly', N'annual')");
                table.HasCheckConstraint("CK_subscriptions_mode_enum", "[mode] IN (N'demo', N'live')");
                table.HasCheckConstraint("CK_subscriptions_status_enum", "[status] IN (N'pending', N'active', N'expired', N'cancelled')");
                table.HasCheckConstraint("CK_subscriptions_rule_1", "[ends_at] > [starts_at]");
            });
            e.HasKey(x => x.Id);
            e.Property(x => x.Id).HasColumnName("id").HasColumnType("bigint").UseIdentityColumn();
            e.Property(x => x.UserId).HasColumnName("user_id").HasColumnType("bigint");
            e.Property(x => x.PlanId).HasColumnName("plan_id").HasColumnType("bigint");
            e.Property(x => x.Cycle).HasColumnName("cycle").HasColumnType("nvarchar(7)").UseCollation("Latin1_General_100_BIN2");
            e.Property(x => x.Mode).HasColumnName("mode").HasColumnType("nvarchar(4)").UseCollation("Latin1_General_100_BIN2");
            e.Property(x => x.Status).HasColumnName("status").HasColumnType("nvarchar(9)").UseCollation("Latin1_General_100_BIN2").HasDefaultValueSql("N'pending'");
            e.Property(x => x.StartsAt).HasColumnName("starts_at").HasColumnType("datetimeoffset");
            e.Property(x => x.EndsAt).HasColumnName("ends_at").HasColumnType("datetimeoffset");
            e.Property(x => x.CancelAtPeriodEnd).HasColumnName("cancel_at_period_end").HasColumnType("bit").HasDefaultValue(false);
            e.Property(x => x.ExternalSubscriptionId).HasColumnName("external_subscription_id").HasColumnType("nvarchar(450)");
            e.Property(x => x.CreatedAt).HasColumnName("created_at").HasColumnType("datetimeoffset").HasDefaultValueSql("TODATETIMEOFFSET(SYSUTCDATETIME(), 0)");
            e.HasIndex(x => x.ExternalSubscriptionId).IsUnique();
            e.HasOne<User>().WithMany().HasForeignKey(x => x.UserId).OnDelete(DeleteBehavior.NoAction);
            e.HasOne<Plan>().WithMany().HasForeignKey(x => x.PlanId).OnDelete(DeleteBehavior.NoAction);
        });

        modelBuilder.Entity<SubscriptionInvoice>(e =>
        {
            e.ToTable("subscription_invoices", table =>
            {
                table.HasCheckConstraint("CK_subscription_invoices_amount_fils", "[amount_fils] >= 0");
                table.HasCheckConstraint("CK_subscription_invoices_currency_enum", "[currency] IN (N'JOD')");
                table.HasCheckConstraint("CK_subscription_invoices_status_enum", "[status] IN (N'simulated', N'open', N'paid', N'failed', N'void')");
            });
            e.HasKey(x => x.Id);
            e.Property(x => x.Id).HasColumnName("id").HasColumnType("bigint").UseIdentityColumn();
            e.Property(x => x.SubscriptionId).HasColumnName("subscription_id").HasColumnType("bigint");
            e.Property(x => x.AmountFils).HasColumnName("amount_fils").HasColumnType("bigint");
            e.Property(x => x.Currency).HasColumnName("currency").HasColumnType("nvarchar(3)").UseCollation("Latin1_General_100_BIN2");
            e.Property(x => x.Status).HasColumnName("status").HasColumnType("nvarchar(9)").UseCollation("Latin1_General_100_BIN2");
            e.Property(x => x.ExternalInvoiceId).HasColumnName("external_invoice_id").HasColumnType("nvarchar(450)");
            e.Property(x => x.PaidAt).HasColumnName("paid_at").HasColumnType("datetimeoffset");
            e.Property(x => x.CreatedAt).HasColumnName("created_at").HasColumnType("datetimeoffset").HasDefaultValueSql("TODATETIMEOFFSET(SYSUTCDATETIME(), 0)");
            e.HasIndex(x => x.ExternalInvoiceId).IsUnique();
            e.HasOne<Subscription>().WithMany().HasForeignKey(x => x.SubscriptionId).OnDelete(DeleteBehavior.NoAction);
        });

        modelBuilder.Entity<ProjectReceipt>(e =>
        {
            e.ToTable("project_receipts", table =>
            {
                table.HasCheckConstraint("CK_project_receipts_amount_fils", "[amount_fils] > 0");
            });
            e.HasKey(x => x.Id);
            e.Property(x => x.Id).HasColumnName("id").HasColumnType("bigint").UseIdentityColumn();
            e.Property(x => x.ProjectId).HasColumnName("project_id").HasColumnType("bigint");
            e.Property(x => x.RecordedBy).HasColumnName("recorded_by").HasColumnType("bigint");
            e.Property(x => x.AmountFils).HasColumnName("amount_fils").HasColumnType("bigint");
            e.Property(x => x.Note).HasColumnName("note").HasColumnType("nvarchar(max)");
            e.Property(x => x.ReceivedOn).HasColumnName("received_on").HasColumnType("date");
            e.Property(x => x.VoidedAt).HasColumnName("voided_at").HasColumnType("datetimeoffset");
            e.Property(x => x.CreatedAt).HasColumnName("created_at").HasColumnType("datetimeoffset").HasDefaultValueSql("TODATETIMEOFFSET(SYSUTCDATETIME(), 0)");
            e.HasOne<Project>().WithMany().HasForeignKey(x => x.ProjectId).OnDelete(DeleteBehavior.NoAction);
            e.HasOne<User>().WithMany().HasForeignKey(x => x.RecordedBy).OnDelete(DeleteBehavior.NoAction);
        });

        modelBuilder.Entity<StripeProjectPayment>(e =>
        {
            e.ToTable("stripe_project_payments", table =>
            {
                table.HasCheckConstraint("CK_stripe_project_payments_mode_enum", "[mode] IN (N'test', N'live')");
                table.HasCheckConstraint("CK_stripe_project_payments_status_enum", "[status] IN (N'open', N'paid', N'expired', N'failed')");
                table.HasCheckConstraint("CK_stripe_project_payments_quote_amount_fils", "[quote_amount_fils] >= 0");
                table.HasCheckConstraint("CK_stripe_project_payments_charge_minor_units", "[charge_minor_units] > 0");
                table.HasCheckConstraint("CK_stripe_project_payments_charge_currency", "DATALENGTH([charge_currency]) = 3 AND [charge_currency] COLLATE Latin1_General_100_BIN2 LIKE '[A-Z][A-Z][A-Z]'");
                table.HasCheckConstraint("CK_stripe_project_payments_rule_1", "[status] <> N'paid' OR [verified_at] IS NOT NULL");
            });
            e.HasKey(x => x.Id);
            e.Property(x => x.Id).HasColumnName("id").HasColumnType("bigint").UseIdentityColumn();
            e.Property(x => x.QuoteId).HasColumnName("quote_id").HasColumnType("bigint");
            e.Property(x => x.PayerId).HasColumnName("payer_id").HasColumnType("bigint");
            e.Property(x => x.CheckoutSessionId).HasColumnName("checkout_session_id").HasColumnType("nvarchar(450)");
            e.Property(x => x.Mode).HasColumnName("mode").HasColumnType("nvarchar(4)").UseCollation("Latin1_General_100_BIN2").HasDefaultValueSql("N'test'");
            e.Property(x => x.Status).HasColumnName("status").HasColumnType("nvarchar(7)").UseCollation("Latin1_General_100_BIN2").HasDefaultValueSql("N'open'");
            e.Property(x => x.QuoteAmountFils).HasColumnName("quote_amount_fils").HasColumnType("bigint");
            e.Property(x => x.ChargeMinorUnits).HasColumnName("charge_minor_units").HasColumnType("bigint");
            e.Property(x => x.ChargeCurrency).HasColumnName("charge_currency").HasColumnType("varchar(3)");
            e.Property(x => x.VerifiedAt).HasColumnName("verified_at").HasColumnType("datetimeoffset");
            e.Property(x => x.CreatedAt).HasColumnName("created_at").HasColumnType("datetimeoffset").HasDefaultValueSql("TODATETIMEOFFSET(SYSUTCDATETIME(), 0)");
            e.HasIndex(x => x.CheckoutSessionId).IsUnique();
            e.HasOne<Quote>().WithMany().HasForeignKey(x => x.QuoteId).OnDelete(DeleteBehavior.NoAction);
            e.HasOne<User>().WithMany().HasForeignKey(x => x.PayerId).OnDelete(DeleteBehavior.NoAction);
        });

        modelBuilder.Entity<ReuseListing>(e =>
        {
            e.ToTable("reuse_listings", table =>
            {
                table.HasCheckConstraint("CK_reuse_listings_price_fils", "[price_fils] >= 0");
                table.HasCheckConstraint("CK_reuse_listings_kind_enum", "[kind] IN (N'reuse', N'donate', N'exchange', N'borrow')");
                table.HasCheckConstraint("CK_reuse_listings_condition_enum", "[condition] IN (N'like_new', N'good', N'fair')");
                table.HasCheckConstraint("CK_reuse_listings_status_enum", "[status] IN (N'pending', N'approved', N'rejected', N'hidden')");
            });
            e.HasKey(x => x.Id);
            e.Property(x => x.Id).HasColumnName("id").HasColumnType("bigint").UseIdentityColumn();
            e.Property(x => x.OwnerId).HasColumnName("owner_id").HasColumnType("bigint");
            e.Property(x => x.PhotoAssetId).HasColumnName("photo_asset_id").HasColumnType("bigint");
            e.Property(x => x.Title).HasColumnName("title").HasColumnType("nvarchar(max)");
            e.Property(x => x.Category).HasColumnName("category").HasColumnType("nvarchar(max)");
            e.Property(x => x.City).HasColumnName("city").HasColumnType("nvarchar(450)");
            e.Property(x => x.Description).HasColumnName("description").HasColumnType("nvarchar(max)");
            e.Property(x => x.PriceFils).HasColumnName("price_fils").HasColumnType("bigint");
            e.Property(x => x.Kind).HasColumnName("kind").HasColumnType("nvarchar(8)").UseCollation("Latin1_General_100_BIN2");
            e.Property(x => x.Condition).HasColumnName("condition").HasColumnType("nvarchar(8)").UseCollation("Latin1_General_100_BIN2");
            e.Property(x => x.Status).HasColumnName("status").HasColumnType("nvarchar(8)").UseCollation("Latin1_General_100_BIN2").HasDefaultValueSql("N'pending'");
            e.Property(x => x.CreatedAt).HasColumnName("created_at").HasColumnType("datetimeoffset").HasDefaultValueSql("TODATETIMEOFFSET(SYSUTCDATETIME(), 0)");
            e.HasIndex(x => new { x.Status, x.City });
            e.HasOne<User>().WithMany().HasForeignKey(x => x.OwnerId).OnDelete(DeleteBehavior.NoAction);
            e.HasOne<Asset>().WithMany().HasForeignKey(x => x.PhotoAssetId).OnDelete(DeleteBehavior.NoAction);
        });

        modelBuilder.Entity<ReuseRequest>(e =>
        {
            e.ToTable("reuse_requests", table =>
            {
                table.HasCheckConstraint("CK_reuse_requests_borrow_days", "[borrow_days] > 0");
                table.HasCheckConstraint("CK_reuse_requests_status_enum", "[status] IN (N'pending', N'accepted', N'rejected')");
            });
            e.HasKey(x => x.Id);
            e.Property(x => x.Id).HasColumnName("id").HasColumnType("bigint").UseIdentityColumn();
            e.Property(x => x.ListingId).HasColumnName("listing_id").HasColumnType("bigint");
            e.Property(x => x.RequesterId).HasColumnName("requester_id").HasColumnType("bigint");
            e.Property(x => x.Message).HasColumnName("message").HasColumnType("nvarchar(max)");
            e.Property(x => x.ExchangeOffer).HasColumnName("exchange_offer").HasColumnType("nvarchar(max)");
            e.Property(x => x.BorrowDays).HasColumnName("borrow_days").HasColumnType("int");
            e.Property(x => x.Status).HasColumnName("status").HasColumnType("nvarchar(8)").UseCollation("Latin1_General_100_BIN2").HasDefaultValueSql("N'pending'");
            e.Property(x => x.CreatedAt).HasColumnName("created_at").HasColumnType("datetimeoffset").HasDefaultValueSql("TODATETIMEOFFSET(SYSUTCDATETIME(), 0)");
            e.HasOne<ReuseListing>().WithMany().HasForeignKey(x => x.ListingId).OnDelete(DeleteBehavior.NoAction);
            e.HasOne<User>().WithMany().HasForeignKey(x => x.RequesterId).OnDelete(DeleteBehavior.NoAction);
        });

        modelBuilder.Entity<Conversation>(e =>
        {
            e.ToTable("conversations");
            e.HasKey(x => x.Id);
            e.Property(x => x.Id).HasColumnName("id").HasColumnType("bigint").UseIdentityColumn();
            e.Property(x => x.HomeownerId).HasColumnName("homeowner_id").HasColumnType("bigint");
            e.Property(x => x.ProfileId).HasColumnName("profile_id").HasColumnType("bigint");
            e.Property(x => x.CreatedAt).HasColumnName("created_at").HasColumnType("datetimeoffset").HasDefaultValueSql("TODATETIMEOFFSET(SYSUTCDATETIME(), 0)");
            e.HasIndex(x => new { x.HomeownerId, x.ProfileId }).IsUnique();
            e.HasOne<User>().WithMany().HasForeignKey(x => x.HomeownerId).OnDelete(DeleteBehavior.NoAction);
            e.HasOne<ProfessionalProfile>().WithMany().HasForeignKey(x => x.ProfileId).OnDelete(DeleteBehavior.NoAction);
        });

        modelBuilder.Entity<Message>(e =>
        {
            e.ToTable("messages", table =>
            {
                table.HasCheckConstraint("CK_messages_rule_1", "NULLIF(TRIM([body]), N'') IS NOT NULL OR [attachment_asset_id] IS NOT NULL");
            });
            e.HasKey(x => x.Id);
            e.Property(x => x.Id).HasColumnName("id").HasColumnType("bigint").UseIdentityColumn();
            e.Property(x => x.ConversationId).HasColumnName("conversation_id").HasColumnType("bigint");
            e.Property(x => x.SenderId).HasColumnName("sender_id").HasColumnType("bigint");
            e.Property(x => x.AttachmentAssetId).HasColumnName("attachment_asset_id").HasColumnType("bigint");
            e.Property(x => x.Body).HasColumnName("body").HasColumnType("nvarchar(max)");
            e.Property(x => x.CreatedAt).HasColumnName("created_at").HasColumnType("datetimeoffset").HasDefaultValueSql("TODATETIMEOFFSET(SYSUTCDATETIME(), 0)");
            e.HasOne<Conversation>().WithMany().HasForeignKey(x => x.ConversationId).OnDelete(DeleteBehavior.NoAction);
            e.HasOne<User>().WithMany().HasForeignKey(x => x.SenderId).OnDelete(DeleteBehavior.NoAction);
            e.HasOne<Asset>().WithMany().HasForeignKey(x => x.AttachmentAssetId).OnDelete(DeleteBehavior.NoAction);
        });

        modelBuilder.Entity<Notification>(e =>
        {
            e.ToTable("notifications", table =>
            {
                table.HasCheckConstraint("CK_notifications_rule_1", "([recipient_id] IS NULL AND [recipient_role] IS NOT NULL) OR ([recipient_id] IS NOT NULL AND [recipient_role] IS NULL)");
            });
            e.HasKey(x => x.Id);
            e.Property(x => x.Id).HasColumnName("id").HasColumnType("bigint").UseIdentityColumn();
            e.Property(x => x.RecipientId).HasColumnName("recipient_id").HasColumnType("bigint");
            e.Property(x => x.RequestId).HasColumnName("request_id").HasColumnType("bigint");
            e.Property(x => x.ProjectId).HasColumnName("project_id").HasColumnType("bigint");
            e.Property(x => x.RecipientRole).HasColumnName("recipient_role").HasColumnType("nvarchar(max)");
            e.Property(x => x.EventType).HasColumnName("event_type").HasColumnType("nvarchar(max)");
            e.Property(x => x.Title).HasColumnName("title").HasColumnType("nvarchar(max)");
            e.Property(x => x.Body).HasColumnName("body").HasColumnType("nvarchar(max)");
            e.Property(x => x.CreatedAt).HasColumnName("created_at").HasColumnType("datetimeoffset").HasDefaultValueSql("TODATETIMEOFFSET(SYSUTCDATETIME(), 0)");
            e.HasIndex(x => new { x.RecipientId, x.CreatedAt });
            e.HasOne<User>().WithMany().HasForeignKey(x => x.RecipientId).OnDelete(DeleteBehavior.NoAction);
            e.HasOne<ServiceRequest>().WithMany().HasForeignKey(x => x.RequestId).OnDelete(DeleteBehavior.NoAction);
            e.HasOne<Project>().WithMany().HasForeignKey(x => x.ProjectId).OnDelete(DeleteBehavior.NoAction);
        });

        modelBuilder.Entity<NotificationRead>(e =>
        {
            e.ToTable("notification_reads");
            e.HasKey(x => x.Id);
            e.Property(x => x.Id).HasColumnName("id").HasColumnType("bigint").UseIdentityColumn();
            e.Property(x => x.NotificationId).HasColumnName("notification_id").HasColumnType("bigint");
            e.Property(x => x.UserId).HasColumnName("user_id").HasColumnType("bigint");
            e.Property(x => x.ReadAt).HasColumnName("read_at").HasColumnType("datetimeoffset");
            e.HasIndex(x => new { x.NotificationId, x.UserId }).IsUnique();
            e.HasOne<Notification>().WithMany().HasForeignKey(x => x.NotificationId).OnDelete(DeleteBehavior.NoAction);
            e.HasOne<User>().WithMany().HasForeignKey(x => x.UserId).OnDelete(DeleteBehavior.NoAction);
        });

        modelBuilder.Entity<SupportTicket>(e =>
        {
            e.ToTable("support_tickets", table =>
            {
                table.HasCheckConstraint("CK_support_tickets_status_enum", "[status] IN (N'open', N'in_review', N'resolved')");
            });
            e.HasKey(x => x.Id);
            e.Property(x => x.Id).HasColumnName("id").HasColumnType("bigint").UseIdentityColumn();
            e.Property(x => x.OwnerId).HasColumnName("owner_id").HasColumnType("bigint");
            e.Property(x => x.ContactEmail).HasColumnName("contact_email").HasColumnType("nvarchar(max)");
            e.Property(x => x.Issue).HasColumnName("issue").HasColumnType("nvarchar(max)");
            e.Property(x => x.Status).HasColumnName("status").HasColumnType("nvarchar(9)").UseCollation("Latin1_General_100_BIN2").HasDefaultValueSql("N'open'");
            e.Property(x => x.UpdatedAt).HasColumnName("updated_at").HasColumnType("datetimeoffset");
            e.Property(x => x.CreatedAt).HasColumnName("created_at").HasColumnType("datetimeoffset").HasDefaultValueSql("TODATETIMEOFFSET(SYSUTCDATETIME(), 0)");
            e.HasOne<User>().WithMany().HasForeignKey(x => x.OwnerId).OnDelete(DeleteBehavior.NoAction);
        });

        modelBuilder.Entity<SiteContent>(e =>
        {
            e.ToTable("site_content", table =>
            {
                table.HasCheckConstraint("CK_site_content_status_enum", "[status] IN (N'draft', N'published', N'hidden')");
            });
            e.HasKey(x => x.Id);
            e.Property(x => x.Id).HasColumnName("id").HasColumnType("bigint").UseIdentityColumn();
            e.Property(x => x.AuthorId).HasColumnName("author_id").HasColumnType("bigint");
            e.Property(x => x.Title).HasColumnName("title").HasColumnType("nvarchar(max)");
            e.Property(x => x.ContentType).HasColumnName("content_type").HasColumnType("nvarchar(max)");
            e.Property(x => x.Body).HasColumnName("body").HasColumnType("nvarchar(max)");
            e.Property(x => x.Status).HasColumnName("status").HasColumnType("nvarchar(9)").UseCollation("Latin1_General_100_BIN2").HasDefaultValueSql("N'draft'");
            e.Property(x => x.CreatedAt).HasColumnName("created_at").HasColumnType("datetimeoffset").HasDefaultValueSql("TODATETIMEOFFSET(SYSUTCDATETIME(), 0)");
            e.HasOne<User>().WithMany().HasForeignKey(x => x.AuthorId).OnDelete(DeleteBehavior.NoAction);
        });

        modelBuilder.Entity<NewsletterSubscription>(e =>
        {
            e.ToTable("newsletter_subscriptions", table =>
            {
                table.HasCheckConstraint("CK_newsletter_subscriptions_email", "[email] COLLATE Latin1_General_100_BIN2 = LOWER([email]) COLLATE Latin1_General_100_BIN2");
            });
            e.HasKey(x => x.Id);
            e.Property(x => x.Id).HasColumnName("id").HasColumnType("bigint").UseIdentityColumn();
            e.Property(x => x.Email).HasColumnName("email").HasColumnType("nvarchar(320)");
            e.Property(x => x.CreatedAt).HasColumnName("created_at").HasColumnType("datetimeoffset").HasDefaultValueSql("TODATETIMEOFFSET(SYSUTCDATETIME(), 0)");
            e.HasIndex(x => x.Email).IsUnique();
        });

    }
}

