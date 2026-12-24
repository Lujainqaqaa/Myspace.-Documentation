// Generated from docs/database/database-data.js by generate-model.cjs.
namespace MySpace.Web.Models;

public sealed class User
{
    public long Id { get; set; }
    public string Email { get; set; } = null!;
    public string DisplayName { get; set; } = null!;
    public string PasswordHash { get; set; } = null!;
    public string Role { get; set; } = null!;
    public string Status { get; set; } = null!;
    public string? City { get; set; }
    public string? Phone { get; set; }
    public DateTimeOffset CreatedAt { get; set; }
}

public sealed class UserSettings
{
    public long Id { get; set; }
    public long UserId { get; set; }
    public string Preferences { get; set; } = null!;
    public DateTimeOffset UpdatedAt { get; set; }
}

public sealed class Asset
{
    public long Id { get; set; }
    public long UploadedBy { get; set; }
    public string StorageKey { get; set; } = null!;
    public string FileName { get; set; } = null!;
    public string ContentType { get; set; } = null!;
    public long SizeBytes { get; set; }
    public DateTimeOffset CreatedAt { get; set; }
}

public sealed class ProfessionalProfile
{
    public long Id { get; set; }
    public long UserId { get; set; }
    public long? PortraitAssetId { get; set; }
    public string StudioName { get; set; } = null!;
    public string Specialty { get; set; } = null!;
    public string City { get; set; } = null!;
    public string? Bio { get; set; }
    public long StartingPriceFils { get; set; }
    public string? Availability { get; set; }
    public string Status { get; set; } = null!;
    public DateTimeOffset? ReviewedAt { get; set; }
    public DateTimeOffset CreatedAt { get; set; }
}

public sealed class PortfolioItem
{
    public long Id { get; set; }
    public long ProfileId { get; set; }
    public long AssetId { get; set; }
    public string? Caption { get; set; }
    public int Position { get; set; }
}

public sealed class Service
{
    public long Id { get; set; }
    public long ProfileId { get; set; }
    public string Name { get; set; } = null!;
    public string? Description { get; set; }
    public bool Active { get; set; }
    public DateTimeOffset CreatedAt { get; set; }
}

public sealed class ServiceFormat
{
    public long Id { get; set; }
    public long ServiceId { get; set; }
    public string Format { get; set; } = null!;
}

public sealed class Room
{
    public long Id { get; set; }
    public long OwnerId { get; set; }
    public long? PhotoAssetId { get; set; }
    public string Name { get; set; } = null!;
    public string RoomType { get; set; } = null!;
    public decimal? WidthM { get; set; }
    public decimal? LengthM { get; set; }
    public decimal? HeightM { get; set; }
    public long BudgetFils { get; set; }
    public string DesignPreferences { get; set; } = null!;
    public DateTimeOffset CreatedAt { get; set; }
}

public sealed class SavedDesign
{
    public long Id { get; set; }
    public long RoomId { get; set; }
    public string Name { get; set; } = null!;
    public string Style { get; set; } = null!;
    public int Variant { get; set; }
    public string Suggestions { get; set; } = null!;
    public DateTimeOffset CreatedAt { get; set; }
}

public sealed class Expense
{
    public long Id { get; set; }
    public long RoomId { get; set; }
    public string Name { get; set; } = null!;
    public string Category { get; set; } = null!;
    public long PlannedFils { get; set; }
    public long ActualFils { get; set; }
    public DateOnly ExpenseOn { get; set; }
    public DateTimeOffset CreatedAt { get; set; }
}

public sealed class FurnitureProduct
{
    public long Id { get; set; }
    public long? ImageAssetId { get; set; }
    public string Name { get; set; } = null!;
    public string Category { get; set; } = null!;
    public string Retailer { get; set; } = null!;
    public string? RetailerUrl { get; set; }
    public string MaterialDetails { get; set; } = null!;
    public long? PriceFils { get; set; }
}

public sealed class ServiceRequest
{
    public long Id { get; set; }
    public long CustomerId { get; set; }
    public long? RoomId { get; set; }
    public long ServiceFormatId { get; set; }
    public string Description { get; set; } = null!;
    public DateOnly? PreferredDate { get; set; }
    public string? VisitArea { get; set; }
    public long BudgetFils { get; set; }
    public string Status { get; set; } = null!;
    public DateTimeOffset? RespondedAt { get; set; }
    public DateTimeOffset CreatedAt { get; set; }
}

public sealed class Appointment
{
    public long Id { get; set; }
    public long RequestId { get; set; }
    public long ProposedBy { get; set; }
    public string Kind { get; set; } = null!;
    public DateTimeOffset StartsAt { get; set; }
    public string? Location { get; set; }
    public string Status { get; set; } = null!;
    public DateTimeOffset CreatedAt { get; set; }
}

public sealed class Project
{
    public long Id { get; set; }
    public long RequestId { get; set; }
    public string Name { get; set; } = null!;
    public string Status { get; set; } = null!;
    public short Progress { get; set; }
    public string? RevisionNote { get; set; }
    public DateTimeOffset? CompletedAt { get; set; }
    public DateTimeOffset CreatedAt { get; set; }
}

public sealed class Quote
{
    public long Id { get; set; }
    public long RequestId { get; set; }
    public string Title { get; set; } = null!;
    public string Scope { get; set; } = null!;
    public long AmountFils { get; set; }
    public DateOnly ValidUntil { get; set; }
    public string Status { get; set; } = null!;
    public DateTimeOffset? RespondedAt { get; set; }
    public DateTimeOffset CreatedAt { get; set; }
}

public sealed class Milestone
{
    public long Id { get; set; }
    public long ProjectId { get; set; }
    public string Title { get; set; } = null!;
    public DateOnly DueOn { get; set; }
    public DateTimeOffset? CompletedAt { get; set; }
    public DateTimeOffset CreatedAt { get; set; }
}

public sealed class ProjectNote
{
    public long Id { get; set; }
    public long ProjectId { get; set; }
    public long AuthorId { get; set; }
    public string Body { get; set; } = null!;
    public DateTimeOffset CreatedAt { get; set; }
}

public sealed class DesignVersion
{
    public long Id { get; set; }
    public long ProjectId { get; set; }
    public long AssetId { get; set; }
    public int VersionNo { get; set; }
    public string? Note { get; set; }
    public bool ForFabrication { get; set; }
    public string ReviewStatus { get; set; } = null!;
    public DateTimeOffset? ReviewedAt { get; set; }
    public DateTimeOffset? ManufacturingAt { get; set; }
    public DateTimeOffset CreatedAt { get; set; }
}

public sealed class Review
{
    public long Id { get; set; }
    public long ProjectId { get; set; }
    public long AuthorId { get; set; }
    public short Rating { get; set; }
    public string Body { get; set; } = null!;
    public string Status { get; set; } = null!;
    public DateTimeOffset CreatedAt { get; set; }
}

public sealed class Plan
{
    public long Id { get; set; }
    public string Code { get; set; } = null!;
    public string Name { get; set; } = null!;
    public long MonthlyFils { get; set; }
    public short PortfolioLimit { get; set; }
    public string Features { get; set; } = null!;
}

public sealed class Subscription
{
    public long Id { get; set; }
    public long UserId { get; set; }
    public long PlanId { get; set; }
    public string Cycle { get; set; } = null!;
    public string Mode { get; set; } = null!;
    public string Status { get; set; } = null!;
    public DateTimeOffset StartsAt { get; set; }
    public DateTimeOffset EndsAt { get; set; }
    public bool CancelAtPeriodEnd { get; set; }
    public string? ExternalSubscriptionId { get; set; }
    public DateTimeOffset CreatedAt { get; set; }
}

public sealed class SubscriptionInvoice
{
    public long Id { get; set; }
    public long SubscriptionId { get; set; }
    public long AmountFils { get; set; }
    public string Currency { get; set; } = null!;
    public string Status { get; set; } = null!;
    public string? ExternalInvoiceId { get; set; }
    public DateTimeOffset? PaidAt { get; set; }
    public DateTimeOffset CreatedAt { get; set; }
}

public sealed class ProjectReceipt
{
    public long Id { get; set; }
    public long ProjectId { get; set; }
    public long RecordedBy { get; set; }
    public long AmountFils { get; set; }
    public string Note { get; set; } = null!;
    public DateOnly ReceivedOn { get; set; }
    public DateTimeOffset? VoidedAt { get; set; }
    public DateTimeOffset CreatedAt { get; set; }
}

public sealed class StripeProjectPayment
{
    public long Id { get; set; }
    public long QuoteId { get; set; }
    public long PayerId { get; set; }
    public string CheckoutSessionId { get; set; } = null!;
    public string Mode { get; set; } = null!;
    public string Status { get; set; } = null!;
    public long QuoteAmountFils { get; set; }
    public long ChargeMinorUnits { get; set; }
    public string ChargeCurrency { get; set; } = null!;
    public DateTimeOffset? VerifiedAt { get; set; }
    public DateTimeOffset CreatedAt { get; set; }
}

public sealed class ReuseListing
{
    public long Id { get; set; }
    public long OwnerId { get; set; }
    public long? PhotoAssetId { get; set; }
    public string Title { get; set; } = null!;
    public string Category { get; set; } = null!;
    public string City { get; set; } = null!;
    public string? Description { get; set; }
    public long PriceFils { get; set; }
    public string Kind { get; set; } = null!;
    public string Condition { get; set; } = null!;
    public string Status { get; set; } = null!;
    public DateTimeOffset CreatedAt { get; set; }
}

public sealed class ReuseRequest
{
    public long Id { get; set; }
    public long ListingId { get; set; }
    public long RequesterId { get; set; }
    public string? Message { get; set; }
    public string? ExchangeOffer { get; set; }
    public int? BorrowDays { get; set; }
    public string Status { get; set; } = null!;
    public DateTimeOffset CreatedAt { get; set; }
}

public sealed class Conversation
{
    public long Id { get; set; }
    public long HomeownerId { get; set; }
    public long ProfileId { get; set; }
    public DateTimeOffset CreatedAt { get; set; }
}

public sealed class Message
{
    public long Id { get; set; }
    public long ConversationId { get; set; }
    public long SenderId { get; set; }
    public long? AttachmentAssetId { get; set; }
    public string? Body { get; set; }
    public DateTimeOffset CreatedAt { get; set; }
}

public sealed class Notification
{
    public long Id { get; set; }
    public long? RecipientId { get; set; }
    public long? RequestId { get; set; }
    public long? ProjectId { get; set; }
    public string? RecipientRole { get; set; }
    public string EventType { get; set; } = null!;
    public string Title { get; set; } = null!;
    public string Body { get; set; } = null!;
    public DateTimeOffset CreatedAt { get; set; }
}

public sealed class NotificationRead
{
    public long Id { get; set; }
    public long NotificationId { get; set; }
    public long UserId { get; set; }
    public DateTimeOffset ReadAt { get; set; }
}

public sealed class SupportTicket
{
    public long Id { get; set; }
    public long? OwnerId { get; set; }
    public string ContactEmail { get; set; } = null!;
    public string Issue { get; set; } = null!;
    public string Status { get; set; } = null!;
    public DateTimeOffset? UpdatedAt { get; set; }
    public DateTimeOffset CreatedAt { get; set; }
}

public sealed class SiteContent
{
    public long Id { get; set; }
    public long? AuthorId { get; set; }
    public string Title { get; set; } = null!;
    public string ContentType { get; set; } = null!;
    public string Body { get; set; } = null!;
    public string Status { get; set; } = null!;
    public DateTimeOffset CreatedAt { get; set; }
}

public sealed class NewsletterSubscription
{
    public long Id { get; set; }
    public string Email { get; set; } = null!;
    public DateTimeOffset CreatedAt { get; set; }
}
