IF OBJECT_ID(N'[__EFMigrationsHistory]') IS NULL
BEGIN
    CREATE TABLE [__EFMigrationsHistory] (
        [MigrationId] nvarchar(150) NOT NULL,
        [ProductVersion] nvarchar(32) NOT NULL,
        CONSTRAINT [PK___EFMigrationsHistory] PRIMARY KEY ([MigrationId])
    );
END;
GO

BEGIN TRANSACTION;
CREATE TABLE [newsletter_subscriptions] (
    [id] bigint NOT NULL IDENTITY,
    [email] nvarchar(320) NOT NULL,
    [created_at] datetimeoffset NOT NULL DEFAULT (TODATETIMEOFFSET(SYSUTCDATETIME(), 0)),
    CONSTRAINT [PK_newsletter_subscriptions] PRIMARY KEY ([id]),
    CONSTRAINT [CK_newsletter_subscriptions_email] CHECK ([email] COLLATE Latin1_General_100_BIN2 = LOWER([email]) COLLATE Latin1_General_100_BIN2)
);

CREATE TABLE [plans] (
    [id] bigint NOT NULL IDENTITY,
    [code] nvarchar(450) NOT NULL,
    [name] nvarchar(max) NOT NULL,
    [monthly_fils] bigint NOT NULL,
    [portfolio_limit] smallint NOT NULL,
    [features] nvarchar(max) NOT NULL DEFAULT (N'[]'),
    CONSTRAINT [PK_plans] PRIMARY KEY ([id]),
    CONSTRAINT [CK_plans_features_json] CHECK (ISJSON([features]) = 1),
    CONSTRAINT [CK_plans_monthly_fils] CHECK ([monthly_fils] >= 0),
    CONSTRAINT [CK_plans_portfolio_limit] CHECK ([portfolio_limit] >= 0)
);

CREATE TABLE [users] (
    [id] bigint NOT NULL IDENTITY,
    [email] nvarchar(320) NOT NULL,
    [display_name] nvarchar(max) NOT NULL,
    [password_hash] nvarchar(max) NOT NULL,
    [role] nvarchar(9) COLLATE Latin1_General_100_BIN2 NOT NULL,
    [status] nvarchar(9) COLLATE Latin1_General_100_BIN2 NOT NULL DEFAULT (N'active'),
    [city] nvarchar(max) NULL,
    [phone] nvarchar(max) NULL,
    [created_at] datetimeoffset NOT NULL DEFAULT (TODATETIMEOFFSET(SYSUTCDATETIME(), 0)),
    CONSTRAINT [PK_users] PRIMARY KEY ([id]),
    CONSTRAINT [CK_users_email] CHECK ([email] COLLATE Latin1_General_100_BIN2 = LOWER([email]) COLLATE Latin1_General_100_BIN2),
    CONSTRAINT [CK_users_role_enum] CHECK ([role] IN (N'homeowner', N'designer', N'provider', N'admin', N'moderator', N'support')),
    CONSTRAINT [CK_users_status_enum] CHECK ([status] IN (N'active', N'suspended'))
);

CREATE TABLE [assets] (
    [id] bigint NOT NULL IDENTITY,
    [uploaded_by] bigint NOT NULL,
    [storage_key] nvarchar(450) NOT NULL,
    [file_name] nvarchar(max) NOT NULL,
    [content_type] nvarchar(max) NOT NULL,
    [size_bytes] bigint NOT NULL,
    [created_at] datetimeoffset NOT NULL DEFAULT (TODATETIMEOFFSET(SYSUTCDATETIME(), 0)),
    CONSTRAINT [PK_assets] PRIMARY KEY ([id]),
    CONSTRAINT [CK_assets_size_bytes] CHECK ([size_bytes] > 0),
    CONSTRAINT [FK_assets_users_uploaded_by] FOREIGN KEY ([uploaded_by]) REFERENCES [users] ([id])
);

CREATE TABLE [site_content] (
    [id] bigint NOT NULL IDENTITY,
    [author_id] bigint NULL,
    [title] nvarchar(max) NOT NULL,
    [content_type] nvarchar(max) NOT NULL,
    [body] nvarchar(max) NOT NULL,
    [status] nvarchar(9) COLLATE Latin1_General_100_BIN2 NOT NULL DEFAULT (N'draft'),
    [created_at] datetimeoffset NOT NULL DEFAULT (TODATETIMEOFFSET(SYSUTCDATETIME(), 0)),
    CONSTRAINT [PK_site_content] PRIMARY KEY ([id]),
    CONSTRAINT [CK_site_content_status_enum] CHECK ([status] IN (N'draft', N'published', N'hidden')),
    CONSTRAINT [FK_site_content_users_author_id] FOREIGN KEY ([author_id]) REFERENCES [users] ([id])
);

CREATE TABLE [subscriptions] (
    [id] bigint NOT NULL IDENTITY,
    [user_id] bigint NOT NULL,
    [plan_id] bigint NOT NULL,
    [cycle] nvarchar(7) COLLATE Latin1_General_100_BIN2 NOT NULL,
    [mode] nvarchar(4) COLLATE Latin1_General_100_BIN2 NOT NULL,
    [status] nvarchar(9) COLLATE Latin1_General_100_BIN2 NOT NULL DEFAULT (N'pending'),
    [starts_at] datetimeoffset NOT NULL,
    [ends_at] datetimeoffset NOT NULL,
    [cancel_at_period_end] bit NOT NULL DEFAULT CAST(0 AS bit),
    [external_subscription_id] nvarchar(450) NULL,
    [created_at] datetimeoffset NOT NULL DEFAULT (TODATETIMEOFFSET(SYSUTCDATETIME(), 0)),
    CONSTRAINT [PK_subscriptions] PRIMARY KEY ([id]),
    CONSTRAINT [CK_subscriptions_cycle_enum] CHECK ([cycle] IN (N'monthly', N'annual')),
    CONSTRAINT [CK_subscriptions_mode_enum] CHECK ([mode] IN (N'demo', N'live')),
    CONSTRAINT [CK_subscriptions_rule_1] CHECK ([ends_at] > [starts_at]),
    CONSTRAINT [CK_subscriptions_status_enum] CHECK ([status] IN (N'pending', N'active', N'expired', N'cancelled')),
    CONSTRAINT [FK_subscriptions_plans_plan_id] FOREIGN KEY ([plan_id]) REFERENCES [plans] ([id]),
    CONSTRAINT [FK_subscriptions_users_user_id] FOREIGN KEY ([user_id]) REFERENCES [users] ([id])
);

CREATE TABLE [support_tickets] (
    [id] bigint NOT NULL IDENTITY,
    [owner_id] bigint NULL,
    [contact_email] nvarchar(max) NOT NULL,
    [issue] nvarchar(max) NOT NULL,
    [status] nvarchar(9) COLLATE Latin1_General_100_BIN2 NOT NULL DEFAULT (N'open'),
    [updated_at] datetimeoffset NULL,
    [created_at] datetimeoffset NOT NULL DEFAULT (TODATETIMEOFFSET(SYSUTCDATETIME(), 0)),
    CONSTRAINT [PK_support_tickets] PRIMARY KEY ([id]),
    CONSTRAINT [CK_support_tickets_status_enum] CHECK ([status] IN (N'open', N'in_review', N'resolved')),
    CONSTRAINT [FK_support_tickets_users_owner_id] FOREIGN KEY ([owner_id]) REFERENCES [users] ([id])
);

CREATE TABLE [user_settings] (
    [id] bigint NOT NULL IDENTITY,
    [user_id] bigint NOT NULL,
    [preferences] nvarchar(max) NOT NULL DEFAULT (N'{}'),
    [updated_at] datetimeoffset NOT NULL,
    CONSTRAINT [PK_user_settings] PRIMARY KEY ([id]),
    CONSTRAINT [CK_user_settings_preferences_json] CHECK (ISJSON([preferences]) = 1),
    CONSTRAINT [FK_user_settings_users_user_id] FOREIGN KEY ([user_id]) REFERENCES [users] ([id])
);

CREATE TABLE [furniture_products] (
    [id] bigint NOT NULL IDENTITY,
    [image_asset_id] bigint NULL,
    [name] nvarchar(max) NOT NULL,
    [category] nvarchar(max) NOT NULL,
    [retailer] nvarchar(max) NOT NULL,
    [retailer_url] nvarchar(max) NULL,
    [material_details] nvarchar(max) NOT NULL DEFAULT (N'{}'),
    [price_fils] bigint NULL,
    CONSTRAINT [PK_furniture_products] PRIMARY KEY ([id]),
    CONSTRAINT [CK_furniture_products_material_details_json] CHECK (ISJSON([material_details]) = 1),
    CONSTRAINT [CK_furniture_products_price_fils] CHECK ([price_fils] >= 0),
    CONSTRAINT [FK_furniture_products_assets_image_asset_id] FOREIGN KEY ([image_asset_id]) REFERENCES [assets] ([id])
);

CREATE TABLE [professional_profiles] (
    [id] bigint NOT NULL IDENTITY,
    [user_id] bigint NOT NULL,
    [portrait_asset_id] bigint NULL,
    [studio_name] nvarchar(max) NOT NULL,
    [specialty] nvarchar(max) NOT NULL,
    [city] nvarchar(450) NOT NULL,
    [bio] nvarchar(max) NULL,
    [starting_price_fils] bigint NOT NULL,
    [availability] nvarchar(max) NULL,
    [status] nvarchar(14) COLLATE Latin1_General_100_BIN2 NOT NULL DEFAULT (N'draft'),
    [reviewed_at] datetimeoffset NULL,
    [created_at] datetimeoffset NOT NULL DEFAULT (TODATETIMEOFFSET(SYSUTCDATETIME(), 0)),
    CONSTRAINT [PK_professional_profiles] PRIMARY KEY ([id]),
    CONSTRAINT [CK_professional_profiles_starting_price_fils] CHECK ([starting_price_fils] >= 0),
    CONSTRAINT [CK_professional_profiles_status_enum] CHECK ([status] IN (N'draft', N'pending_review', N'approved', N'rejected')),
    CONSTRAINT [FK_professional_profiles_assets_portrait_asset_id] FOREIGN KEY ([portrait_asset_id]) REFERENCES [assets] ([id]),
    CONSTRAINT [FK_professional_profiles_users_user_id] FOREIGN KEY ([user_id]) REFERENCES [users] ([id])
);

CREATE TABLE [reuse_listings] (
    [id] bigint NOT NULL IDENTITY,
    [owner_id] bigint NOT NULL,
    [photo_asset_id] bigint NULL,
    [title] nvarchar(max) NOT NULL,
    [category] nvarchar(max) NOT NULL,
    [city] nvarchar(450) NOT NULL,
    [description] nvarchar(max) NULL,
    [price_fils] bigint NOT NULL,
    [kind] nvarchar(8) COLLATE Latin1_General_100_BIN2 NOT NULL,
    [condition] nvarchar(8) COLLATE Latin1_General_100_BIN2 NOT NULL,
    [status] nvarchar(8) COLLATE Latin1_General_100_BIN2 NOT NULL DEFAULT (N'pending'),
    [created_at] datetimeoffset NOT NULL DEFAULT (TODATETIMEOFFSET(SYSUTCDATETIME(), 0)),
    CONSTRAINT [PK_reuse_listings] PRIMARY KEY ([id]),
    CONSTRAINT [CK_reuse_listings_condition_enum] CHECK ([condition] IN (N'like_new', N'good', N'fair')),
    CONSTRAINT [CK_reuse_listings_kind_enum] CHECK ([kind] IN (N'reuse', N'donate', N'exchange', N'borrow')),
    CONSTRAINT [CK_reuse_listings_price_fils] CHECK ([price_fils] >= 0),
    CONSTRAINT [CK_reuse_listings_status_enum] CHECK ([status] IN (N'pending', N'approved', N'rejected', N'hidden')),
    CONSTRAINT [FK_reuse_listings_assets_photo_asset_id] FOREIGN KEY ([photo_asset_id]) REFERENCES [assets] ([id]),
    CONSTRAINT [FK_reuse_listings_users_owner_id] FOREIGN KEY ([owner_id]) REFERENCES [users] ([id])
);

CREATE TABLE [rooms] (
    [id] bigint NOT NULL IDENTITY,
    [owner_id] bigint NOT NULL,
    [photo_asset_id] bigint NULL,
    [name] nvarchar(max) NOT NULL,
    [room_type] nvarchar(max) NOT NULL,
    [width_m] decimal(6,2) NULL,
    [length_m] decimal(6,2) NULL,
    [height_m] decimal(6,2) NULL,
    [budget_fils] bigint NOT NULL,
    [design_preferences] nvarchar(max) NOT NULL DEFAULT (N'{}'),
    [created_at] datetimeoffset NOT NULL DEFAULT (TODATETIMEOFFSET(SYSUTCDATETIME(), 0)),
    CONSTRAINT [PK_rooms] PRIMARY KEY ([id]),
    CONSTRAINT [CK_rooms_budget_fils] CHECK ([budget_fils] >= 0),
    CONSTRAINT [CK_rooms_design_preferences_json] CHECK (ISJSON([design_preferences]) = 1),
    CONSTRAINT [CK_rooms_height_m] CHECK ([height_m] > 0),
    CONSTRAINT [CK_rooms_length_m] CHECK ([length_m] > 0),
    CONSTRAINT [CK_rooms_width_m] CHECK ([width_m] > 0),
    CONSTRAINT [FK_rooms_assets_photo_asset_id] FOREIGN KEY ([photo_asset_id]) REFERENCES [assets] ([id]),
    CONSTRAINT [FK_rooms_users_owner_id] FOREIGN KEY ([owner_id]) REFERENCES [users] ([id])
);

CREATE TABLE [subscription_invoices] (
    [id] bigint NOT NULL IDENTITY,
    [subscription_id] bigint NOT NULL,
    [amount_fils] bigint NOT NULL,
    [currency] nvarchar(3) COLLATE Latin1_General_100_BIN2 NOT NULL,
    [status] nvarchar(9) COLLATE Latin1_General_100_BIN2 NOT NULL,
    [external_invoice_id] nvarchar(450) NULL,
    [paid_at] datetimeoffset NULL,
    [created_at] datetimeoffset NOT NULL DEFAULT (TODATETIMEOFFSET(SYSUTCDATETIME(), 0)),
    CONSTRAINT [PK_subscription_invoices] PRIMARY KEY ([id]),
    CONSTRAINT [CK_subscription_invoices_amount_fils] CHECK ([amount_fils] >= 0),
    CONSTRAINT [CK_subscription_invoices_currency_enum] CHECK ([currency] IN (N'JOD')),
    CONSTRAINT [CK_subscription_invoices_status_enum] CHECK ([status] IN (N'simulated', N'open', N'paid', N'failed', N'void')),
    CONSTRAINT [FK_subscription_invoices_subscriptions_subscription_id] FOREIGN KEY ([subscription_id]) REFERENCES [subscriptions] ([id])
);

CREATE TABLE [conversations] (
    [id] bigint NOT NULL IDENTITY,
    [homeowner_id] bigint NOT NULL,
    [profile_id] bigint NOT NULL,
    [created_at] datetimeoffset NOT NULL DEFAULT (TODATETIMEOFFSET(SYSUTCDATETIME(), 0)),
    CONSTRAINT [PK_conversations] PRIMARY KEY ([id]),
    CONSTRAINT [FK_conversations_professional_profiles_profile_id] FOREIGN KEY ([profile_id]) REFERENCES [professional_profiles] ([id]),
    CONSTRAINT [FK_conversations_users_homeowner_id] FOREIGN KEY ([homeowner_id]) REFERENCES [users] ([id])
);

CREATE TABLE [portfolio_items] (
    [id] bigint NOT NULL IDENTITY,
    [profile_id] bigint NOT NULL,
    [asset_id] bigint NOT NULL,
    [caption] nvarchar(max) NULL,
    [position] int NOT NULL,
    CONSTRAINT [PK_portfolio_items] PRIMARY KEY ([id]),
    CONSTRAINT [CK_portfolio_items_position] CHECK ([position] >= 0),
    CONSTRAINT [FK_portfolio_items_assets_asset_id] FOREIGN KEY ([asset_id]) REFERENCES [assets] ([id]),
    CONSTRAINT [FK_portfolio_items_professional_profiles_profile_id] FOREIGN KEY ([profile_id]) REFERENCES [professional_profiles] ([id])
);

CREATE TABLE [services] (
    [id] bigint NOT NULL IDENTITY,
    [profile_id] bigint NOT NULL,
    [name] nvarchar(450) NOT NULL,
    [description] nvarchar(max) NULL,
    [active] bit NOT NULL DEFAULT CAST(1 AS bit),
    [created_at] datetimeoffset NOT NULL DEFAULT (TODATETIMEOFFSET(SYSUTCDATETIME(), 0)),
    CONSTRAINT [PK_services] PRIMARY KEY ([id]),
    CONSTRAINT [FK_services_professional_profiles_profile_id] FOREIGN KEY ([profile_id]) REFERENCES [professional_profiles] ([id])
);

CREATE TABLE [reuse_requests] (
    [id] bigint NOT NULL IDENTITY,
    [listing_id] bigint NOT NULL,
    [requester_id] bigint NOT NULL,
    [message] nvarchar(max) NULL,
    [exchange_offer] nvarchar(max) NULL,
    [borrow_days] int NULL,
    [status] nvarchar(8) COLLATE Latin1_General_100_BIN2 NOT NULL DEFAULT (N'pending'),
    [created_at] datetimeoffset NOT NULL DEFAULT (TODATETIMEOFFSET(SYSUTCDATETIME(), 0)),
    CONSTRAINT [PK_reuse_requests] PRIMARY KEY ([id]),
    CONSTRAINT [CK_reuse_requests_borrow_days] CHECK ([borrow_days] > 0),
    CONSTRAINT [CK_reuse_requests_status_enum] CHECK ([status] IN (N'pending', N'accepted', N'rejected')),
    CONSTRAINT [FK_reuse_requests_reuse_listings_listing_id] FOREIGN KEY ([listing_id]) REFERENCES [reuse_listings] ([id]),
    CONSTRAINT [FK_reuse_requests_users_requester_id] FOREIGN KEY ([requester_id]) REFERENCES [users] ([id])
);

CREATE TABLE [expenses] (
    [id] bigint NOT NULL IDENTITY,
    [room_id] bigint NOT NULL,
    [name] nvarchar(max) NOT NULL,
    [category] nvarchar(max) NOT NULL,
    [planned_fils] bigint NOT NULL,
    [actual_fils] bigint NOT NULL,
    [expense_on] date NOT NULL,
    [created_at] datetimeoffset NOT NULL DEFAULT (TODATETIMEOFFSET(SYSUTCDATETIME(), 0)),
    CONSTRAINT [PK_expenses] PRIMARY KEY ([id]),
    CONSTRAINT [CK_expenses_actual_fils] CHECK ([actual_fils] >= 0),
    CONSTRAINT [CK_expenses_planned_fils] CHECK ([planned_fils] >= 0),
    CONSTRAINT [FK_expenses_rooms_room_id] FOREIGN KEY ([room_id]) REFERENCES [rooms] ([id])
);

CREATE TABLE [saved_designs] (
    [id] bigint NOT NULL IDENTITY,
    [room_id] bigint NOT NULL,
    [name] nvarchar(max) NOT NULL,
    [style] nvarchar(max) NOT NULL,
    [variant] int NOT NULL,
    [suggestions] nvarchar(max) NOT NULL DEFAULT (N'[]'),
    [created_at] datetimeoffset NOT NULL DEFAULT (TODATETIMEOFFSET(SYSUTCDATETIME(), 0)),
    CONSTRAINT [PK_saved_designs] PRIMARY KEY ([id]),
    CONSTRAINT [CK_saved_designs_suggestions_json] CHECK (ISJSON([suggestions]) = 1),
    CONSTRAINT [CK_saved_designs_variant] CHECK ([variant] >= 0),
    CONSTRAINT [FK_saved_designs_rooms_room_id] FOREIGN KEY ([room_id]) REFERENCES [rooms] ([id])
);

CREATE TABLE [messages] (
    [id] bigint NOT NULL IDENTITY,
    [conversation_id] bigint NOT NULL,
    [sender_id] bigint NOT NULL,
    [attachment_asset_id] bigint NULL,
    [body] nvarchar(max) NULL,
    [created_at] datetimeoffset NOT NULL DEFAULT (TODATETIMEOFFSET(SYSUTCDATETIME(), 0)),
    CONSTRAINT [PK_messages] PRIMARY KEY ([id]),
    CONSTRAINT [CK_messages_rule_1] CHECK (NULLIF(TRIM([body]), N'') IS NOT NULL OR [attachment_asset_id] IS NOT NULL),
    CONSTRAINT [FK_messages_assets_attachment_asset_id] FOREIGN KEY ([attachment_asset_id]) REFERENCES [assets] ([id]),
    CONSTRAINT [FK_messages_conversations_conversation_id] FOREIGN KEY ([conversation_id]) REFERENCES [conversations] ([id]),
    CONSTRAINT [FK_messages_users_sender_id] FOREIGN KEY ([sender_id]) REFERENCES [users] ([id])
);

CREATE TABLE [service_formats] (
    [id] bigint NOT NULL IDENTITY,
    [service_id] bigint NOT NULL,
    [format] nvarchar(11) COLLATE Latin1_General_100_BIN2 NOT NULL,
    CONSTRAINT [PK_service_formats] PRIMARY KEY ([id]),
    CONSTRAINT [CK_service_formats_format_enum] CHECK ([format] IN (N'remote', N'visit', N'supervision')),
    CONSTRAINT [FK_service_formats_services_service_id] FOREIGN KEY ([service_id]) REFERENCES [services] ([id])
);

CREATE TABLE [service_requests] (
    [id] bigint NOT NULL IDENTITY,
    [customer_id] bigint NOT NULL,
    [room_id] bigint NULL,
    [service_format_id] bigint NOT NULL,
    [description] nvarchar(max) NOT NULL,
    [preferred_date] date NULL,
    [visit_area] nvarchar(max) NULL,
    [budget_fils] bigint NOT NULL,
    [status] nvarchar(9) COLLATE Latin1_General_100_BIN2 NOT NULL DEFAULT (N'pending'),
    [responded_at] datetimeoffset NULL,
    [created_at] datetimeoffset NOT NULL DEFAULT (TODATETIMEOFFSET(SYSUTCDATETIME(), 0)),
    CONSTRAINT [PK_service_requests] PRIMARY KEY ([id]),
    CONSTRAINT [CK_service_requests_budget_fils] CHECK ([budget_fils] >= 0),
    CONSTRAINT [CK_service_requests_status_enum] CHECK ([status] IN (N'pending', N'accepted', N'rejected', N'cancelled')),
    CONSTRAINT [FK_service_requests_rooms_room_id] FOREIGN KEY ([room_id]) REFERENCES [rooms] ([id]),
    CONSTRAINT [FK_service_requests_service_formats_service_format_id] FOREIGN KEY ([service_format_id]) REFERENCES [service_formats] ([id]),
    CONSTRAINT [FK_service_requests_users_customer_id] FOREIGN KEY ([customer_id]) REFERENCES [users] ([id])
);

CREATE TABLE [appointments] (
    [id] bigint NOT NULL IDENTITY,
    [request_id] bigint NOT NULL,
    [proposed_by] bigint NOT NULL,
    [kind] nvarchar(14) COLLATE Latin1_General_100_BIN2 NOT NULL,
    [starts_at] datetimeoffset NOT NULL,
    [location] nvarchar(max) NULL,
    [status] nvarchar(10) COLLATE Latin1_General_100_BIN2 NOT NULL DEFAULT (N'pending'),
    [created_at] datetimeoffset NOT NULL DEFAULT (TODATETIMEOFFSET(SYSUTCDATETIME(), 0)),
    CONSTRAINT [PK_appointments] PRIMARY KEY ([id]),
    CONSTRAINT [CK_appointments_kind_enum] CHECK ([kind] IN (N'site_visit', N'workshop_visit', N'sample_pickup')),
    CONSTRAINT [CK_appointments_status_enum] CHECK ([status] IN (N'pending', N'confirmed', N'declined', N'superseded')),
    CONSTRAINT [FK_appointments_service_requests_request_id] FOREIGN KEY ([request_id]) REFERENCES [service_requests] ([id]),
    CONSTRAINT [FK_appointments_users_proposed_by] FOREIGN KEY ([proposed_by]) REFERENCES [users] ([id])
);

CREATE TABLE [projects] (
    [id] bigint NOT NULL IDENTITY,
    [request_id] bigint NOT NULL,
    [name] nvarchar(max) NOT NULL,
    [status] nvarchar(21) COLLATE Latin1_General_100_BIN2 NOT NULL DEFAULT (N'accepted'),
    [progress] smallint NOT NULL DEFAULT (0),
    [revision_note] nvarchar(max) NULL,
    [completed_at] datetimeoffset NULL,
    [created_at] datetimeoffset NOT NULL DEFAULT (TODATETIMEOFFSET(SYSUTCDATETIME(), 0)),
    CONSTRAINT [PK_projects] PRIMARY KEY ([id]),
    CONSTRAINT [CK_projects_progress] CHECK ([progress] BETWEEN 0 AND 100),
    CONSTRAINT [CK_projects_rule_1] CHECK (([status] = N'completed' AND [completed_at] IS NOT NULL) OR ([status] <> N'completed' AND [completed_at] IS NULL)),
    CONSTRAINT [CK_projects_status_enum] CHECK ([status] IN (N'accepted', N'in_progress', N'awaiting_confirmation', N'changes_requested', N'completed')),
    CONSTRAINT [FK_projects_service_requests_request_id] FOREIGN KEY ([request_id]) REFERENCES [service_requests] ([id])
);

CREATE TABLE [quotes] (
    [id] bigint NOT NULL IDENTITY,
    [request_id] bigint NOT NULL,
    [title] nvarchar(max) NOT NULL,
    [scope] nvarchar(max) NOT NULL,
    [amount_fils] bigint NOT NULL,
    [valid_until] date NOT NULL,
    [status] nvarchar(9) COLLATE Latin1_General_100_BIN2 NOT NULL DEFAULT (N'sent'),
    [responded_at] datetimeoffset NULL,
    [created_at] datetimeoffset NOT NULL DEFAULT (TODATETIMEOFFSET(SYSUTCDATETIME(), 0)),
    CONSTRAINT [PK_quotes] PRIMARY KEY ([id]),
    CONSTRAINT [CK_quotes_amount_fils] CHECK ([amount_fils] > 0),
    CONSTRAINT [CK_quotes_status_enum] CHECK ([status] IN (N'sent', N'accepted', N'declined', N'withdrawn')),
    CONSTRAINT [FK_quotes_service_requests_request_id] FOREIGN KEY ([request_id]) REFERENCES [service_requests] ([id])
);

CREATE TABLE [design_versions] (
    [id] bigint NOT NULL IDENTITY,
    [project_id] bigint NOT NULL,
    [asset_id] bigint NOT NULL,
    [version_no] int NOT NULL,
    [note] nvarchar(max) NULL,
    [for_fabrication] bit NOT NULL DEFAULT CAST(0 AS bit),
    [review_status] nvarchar(17) COLLATE Latin1_General_100_BIN2 NOT NULL DEFAULT (N'awaiting_review'),
    [reviewed_at] datetimeoffset NULL,
    [manufacturing_at] datetimeoffset NULL,
    [created_at] datetimeoffset NOT NULL DEFAULT (TODATETIMEOFFSET(SYSUTCDATETIME(), 0)),
    CONSTRAINT [PK_design_versions] PRIMARY KEY ([id]),
    CONSTRAINT [CK_design_versions_review_status_enum] CHECK ([review_status] IN (N'awaiting_review', N'approved', N'changes_requested')),
    CONSTRAINT [CK_design_versions_rule_1] CHECK ([manufacturing_at] IS NULL OR ([for_fabrication] = 1 AND [review_status] = N'approved')),
    CONSTRAINT [CK_design_versions_version_no] CHECK ([version_no] > 0),
    CONSTRAINT [FK_design_versions_assets_asset_id] FOREIGN KEY ([asset_id]) REFERENCES [assets] ([id]),
    CONSTRAINT [FK_design_versions_projects_project_id] FOREIGN KEY ([project_id]) REFERENCES [projects] ([id])
);

CREATE TABLE [milestones] (
    [id] bigint NOT NULL IDENTITY,
    [project_id] bigint NOT NULL,
    [title] nvarchar(max) NOT NULL,
    [due_on] date NOT NULL,
    [completed_at] datetimeoffset NULL,
    [created_at] datetimeoffset NOT NULL DEFAULT (TODATETIMEOFFSET(SYSUTCDATETIME(), 0)),
    CONSTRAINT [PK_milestones] PRIMARY KEY ([id]),
    CONSTRAINT [FK_milestones_projects_project_id] FOREIGN KEY ([project_id]) REFERENCES [projects] ([id])
);

CREATE TABLE [notifications] (
    [id] bigint NOT NULL IDENTITY,
    [recipient_id] bigint NULL,
    [request_id] bigint NULL,
    [project_id] bigint NULL,
    [recipient_role] nvarchar(max) NULL,
    [event_type] nvarchar(max) NOT NULL,
    [title] nvarchar(max) NOT NULL,
    [body] nvarchar(max) NOT NULL,
    [created_at] datetimeoffset NOT NULL DEFAULT (TODATETIMEOFFSET(SYSUTCDATETIME(), 0)),
    CONSTRAINT [PK_notifications] PRIMARY KEY ([id]),
    CONSTRAINT [CK_notifications_rule_1] CHECK (([recipient_id] IS NULL AND [recipient_role] IS NOT NULL) OR ([recipient_id] IS NOT NULL AND [recipient_role] IS NULL)),
    CONSTRAINT [FK_notifications_projects_project_id] FOREIGN KEY ([project_id]) REFERENCES [projects] ([id]),
    CONSTRAINT [FK_notifications_service_requests_request_id] FOREIGN KEY ([request_id]) REFERENCES [service_requests] ([id]),
    CONSTRAINT [FK_notifications_users_recipient_id] FOREIGN KEY ([recipient_id]) REFERENCES [users] ([id])
);

CREATE TABLE [project_notes] (
    [id] bigint NOT NULL IDENTITY,
    [project_id] bigint NOT NULL,
    [author_id] bigint NOT NULL,
    [body] nvarchar(max) NOT NULL,
    [created_at] datetimeoffset NOT NULL DEFAULT (TODATETIMEOFFSET(SYSUTCDATETIME(), 0)),
    CONSTRAINT [PK_project_notes] PRIMARY KEY ([id]),
    CONSTRAINT [FK_project_notes_projects_project_id] FOREIGN KEY ([project_id]) REFERENCES [projects] ([id]),
    CONSTRAINT [FK_project_notes_users_author_id] FOREIGN KEY ([author_id]) REFERENCES [users] ([id])
);

CREATE TABLE [project_receipts] (
    [id] bigint NOT NULL IDENTITY,
    [project_id] bigint NOT NULL,
    [recorded_by] bigint NOT NULL,
    [amount_fils] bigint NOT NULL,
    [note] nvarchar(max) NOT NULL,
    [received_on] date NOT NULL,
    [voided_at] datetimeoffset NULL,
    [created_at] datetimeoffset NOT NULL DEFAULT (TODATETIMEOFFSET(SYSUTCDATETIME(), 0)),
    CONSTRAINT [PK_project_receipts] PRIMARY KEY ([id]),
    CONSTRAINT [CK_project_receipts_amount_fils] CHECK ([amount_fils] > 0),
    CONSTRAINT [FK_project_receipts_projects_project_id] FOREIGN KEY ([project_id]) REFERENCES [projects] ([id]),
    CONSTRAINT [FK_project_receipts_users_recorded_by] FOREIGN KEY ([recorded_by]) REFERENCES [users] ([id])
);

CREATE TABLE [reviews] (
    [id] bigint NOT NULL IDENTITY,
    [project_id] bigint NOT NULL,
    [author_id] bigint NOT NULL,
    [rating] smallint NOT NULL,
    [body] nvarchar(max) NOT NULL,
    [status] nvarchar(9) COLLATE Latin1_General_100_BIN2 NOT NULL DEFAULT (N'published'),
    [created_at] datetimeoffset NOT NULL DEFAULT (TODATETIMEOFFSET(SYSUTCDATETIME(), 0)),
    CONSTRAINT [PK_reviews] PRIMARY KEY ([id]),
    CONSTRAINT [CK_reviews_rating] CHECK ([rating] BETWEEN 1 AND 5),
    CONSTRAINT [CK_reviews_status_enum] CHECK ([status] IN (N'published', N'hidden', N'rejected')),
    CONSTRAINT [FK_reviews_projects_project_id] FOREIGN KEY ([project_id]) REFERENCES [projects] ([id]),
    CONSTRAINT [FK_reviews_users_author_id] FOREIGN KEY ([author_id]) REFERENCES [users] ([id])
);

CREATE TABLE [stripe_project_payments] (
    [id] bigint NOT NULL IDENTITY,
    [quote_id] bigint NOT NULL,
    [payer_id] bigint NOT NULL,
    [checkout_session_id] nvarchar(450) NOT NULL,
    [mode] nvarchar(4) COLLATE Latin1_General_100_BIN2 NOT NULL DEFAULT (N'test'),
    [status] nvarchar(7) COLLATE Latin1_General_100_BIN2 NOT NULL DEFAULT (N'open'),
    [quote_amount_fils] bigint NOT NULL,
    [charge_minor_units] bigint NOT NULL,
    [charge_currency] varchar(3) NOT NULL,
    [verified_at] datetimeoffset NULL,
    [created_at] datetimeoffset NOT NULL DEFAULT (TODATETIMEOFFSET(SYSUTCDATETIME(), 0)),
    CONSTRAINT [PK_stripe_project_payments] PRIMARY KEY ([id]),
    CONSTRAINT [CK_stripe_project_payments_charge_currency] CHECK (DATALENGTH([charge_currency]) = 3 AND [charge_currency] COLLATE Latin1_General_100_BIN2 LIKE '[A-Z][A-Z][A-Z]'),
    CONSTRAINT [CK_stripe_project_payments_charge_minor_units] CHECK ([charge_minor_units] > 0),
    CONSTRAINT [CK_stripe_project_payments_mode_enum] CHECK ([mode] IN (N'test', N'live')),
    CONSTRAINT [CK_stripe_project_payments_quote_amount_fils] CHECK ([quote_amount_fils] >= 0),
    CONSTRAINT [CK_stripe_project_payments_rule_1] CHECK ([status] <> N'paid' OR [verified_at] IS NOT NULL),
    CONSTRAINT [CK_stripe_project_payments_status_enum] CHECK ([status] IN (N'open', N'paid', N'expired', N'failed')),
    CONSTRAINT [FK_stripe_project_payments_quotes_quote_id] FOREIGN KEY ([quote_id]) REFERENCES [quotes] ([id]),
    CONSTRAINT [FK_stripe_project_payments_users_payer_id] FOREIGN KEY ([payer_id]) REFERENCES [users] ([id])
);

CREATE TABLE [notification_reads] (
    [id] bigint NOT NULL IDENTITY,
    [notification_id] bigint NOT NULL,
    [user_id] bigint NOT NULL,
    [read_at] datetimeoffset NOT NULL,
    CONSTRAINT [PK_notification_reads] PRIMARY KEY ([id]),
    CONSTRAINT [FK_notification_reads_notifications_notification_id] FOREIGN KEY ([notification_id]) REFERENCES [notifications] ([id]),
    CONSTRAINT [FK_notification_reads_users_user_id] FOREIGN KEY ([user_id]) REFERENCES [users] ([id])
);

CREATE INDEX [IX_appointments_proposed_by] ON [appointments] ([proposed_by]);

CREATE INDEX [IX_appointments_request_id] ON [appointments] ([request_id]);

CREATE UNIQUE INDEX [IX_assets_storage_key] ON [assets] ([storage_key]);

CREATE INDEX [IX_assets_uploaded_by] ON [assets] ([uploaded_by]);

CREATE UNIQUE INDEX [IX_conversations_homeowner_id_profile_id] ON [conversations] ([homeowner_id], [profile_id]);

CREATE INDEX [IX_conversations_profile_id] ON [conversations] ([profile_id]);

CREATE INDEX [IX_design_versions_asset_id] ON [design_versions] ([asset_id]);

CREATE UNIQUE INDEX [IX_design_versions_project_id_version_no] ON [design_versions] ([project_id], [version_no]);

CREATE INDEX [IX_expenses_room_id] ON [expenses] ([room_id]);

CREATE INDEX [IX_furniture_products_image_asset_id] ON [furniture_products] ([image_asset_id]);

CREATE INDEX [IX_messages_attachment_asset_id] ON [messages] ([attachment_asset_id]);

CREATE INDEX [IX_messages_conversation_id] ON [messages] ([conversation_id]);

CREATE INDEX [IX_messages_sender_id] ON [messages] ([sender_id]);

CREATE INDEX [IX_milestones_project_id] ON [milestones] ([project_id]);

CREATE UNIQUE INDEX [IX_newsletter_subscriptions_email] ON [newsletter_subscriptions] ([email]);

CREATE UNIQUE INDEX [IX_notification_reads_notification_id_user_id] ON [notification_reads] ([notification_id], [user_id]);

CREATE INDEX [IX_notification_reads_user_id] ON [notification_reads] ([user_id]);

CREATE INDEX [IX_notifications_project_id] ON [notifications] ([project_id]);

CREATE INDEX [IX_notifications_recipient_id_created_at] ON [notifications] ([recipient_id], [created_at]);

CREATE INDEX [IX_notifications_request_id] ON [notifications] ([request_id]);

CREATE UNIQUE INDEX [IX_plans_code] ON [plans] ([code]);

CREATE INDEX [IX_portfolio_items_asset_id] ON [portfolio_items] ([asset_id]);

CREATE UNIQUE INDEX [IX_portfolio_items_profile_id_position] ON [portfolio_items] ([profile_id], [position]);

CREATE INDEX [IX_professional_profiles_portrait_asset_id] ON [professional_profiles] ([portrait_asset_id]);

CREATE INDEX [IX_professional_profiles_status_city] ON [professional_profiles] ([status], [city]);

CREATE UNIQUE INDEX [IX_professional_profiles_user_id] ON [professional_profiles] ([user_id]);

CREATE INDEX [IX_project_notes_author_id] ON [project_notes] ([author_id]);

CREATE INDEX [IX_project_notes_project_id] ON [project_notes] ([project_id]);

CREATE INDEX [IX_project_receipts_project_id] ON [project_receipts] ([project_id]);

CREATE INDEX [IX_project_receipts_recorded_by] ON [project_receipts] ([recorded_by]);

CREATE UNIQUE INDEX [IX_projects_request_id] ON [projects] ([request_id]);

CREATE INDEX [IX_quotes_request_id_status] ON [quotes] ([request_id], [status]);

CREATE INDEX [IX_reuse_listings_owner_id] ON [reuse_listings] ([owner_id]);

CREATE INDEX [IX_reuse_listings_photo_asset_id] ON [reuse_listings] ([photo_asset_id]);

CREATE INDEX [IX_reuse_listings_status_city] ON [reuse_listings] ([status], [city]);

CREATE INDEX [IX_reuse_requests_listing_id] ON [reuse_requests] ([listing_id]);

CREATE INDEX [IX_reuse_requests_requester_id] ON [reuse_requests] ([requester_id]);

CREATE INDEX [IX_reviews_author_id] ON [reviews] ([author_id]);

CREATE UNIQUE INDEX [IX_reviews_project_id] ON [reviews] ([project_id]);

CREATE INDEX [IX_rooms_owner_id] ON [rooms] ([owner_id]);

CREATE INDEX [IX_rooms_photo_asset_id] ON [rooms] ([photo_asset_id]);

CREATE INDEX [IX_saved_designs_room_id] ON [saved_designs] ([room_id]);

CREATE UNIQUE INDEX [IX_service_formats_service_id_format] ON [service_formats] ([service_id], [format]);

CREATE INDEX [IX_service_requests_customer_id_created_at] ON [service_requests] ([customer_id], [created_at]);

CREATE INDEX [IX_service_requests_room_id] ON [service_requests] ([room_id]);

CREATE INDEX [IX_service_requests_service_format_id] ON [service_requests] ([service_format_id]);

CREATE UNIQUE INDEX [IX_services_profile_id_name] ON [services] ([profile_id], [name]);

CREATE INDEX [IX_site_content_author_id] ON [site_content] ([author_id]);

CREATE UNIQUE INDEX [IX_stripe_project_payments_checkout_session_id] ON [stripe_project_payments] ([checkout_session_id]);

CREATE INDEX [IX_stripe_project_payments_payer_id] ON [stripe_project_payments] ([payer_id]);

CREATE INDEX [IX_stripe_project_payments_quote_id] ON [stripe_project_payments] ([quote_id]);

CREATE UNIQUE INDEX [IX_subscription_invoices_external_invoice_id] ON [subscription_invoices] ([external_invoice_id]) WHERE [external_invoice_id] IS NOT NULL;

CREATE INDEX [IX_subscription_invoices_subscription_id] ON [subscription_invoices] ([subscription_id]);

CREATE UNIQUE INDEX [IX_subscriptions_external_subscription_id] ON [subscriptions] ([external_subscription_id]) WHERE [external_subscription_id] IS NOT NULL;

CREATE INDEX [IX_subscriptions_plan_id] ON [subscriptions] ([plan_id]);

CREATE INDEX [IX_subscriptions_user_id] ON [subscriptions] ([user_id]);

CREATE INDEX [IX_support_tickets_owner_id] ON [support_tickets] ([owner_id]);

CREATE UNIQUE INDEX [IX_user_settings_user_id] ON [user_settings] ([user_id]);

CREATE UNIQUE INDEX [IX_users_email] ON [users] ([email]);

INSERT INTO [__EFMigrationsHistory] ([MigrationId], [ProductVersion])
VALUES (N'20261207110934_InitialCreate', N'10.0.14');

COMMIT;
GO

