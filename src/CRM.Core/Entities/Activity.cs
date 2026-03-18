using CRM.Core.Enums;

namespace CRM.Core.Entities;

public class Activity : BaseEntity
{
    public ActivityType Type { get; set; }
    public string Subject { get; set; } = string.Empty;
    public string? Description { get; set; }
    public DateTime? DueDate { get; set; }
    public DateTime? CompletedAt { get; set; }
    public bool IsCompleted { get; set; }
    public int? DurationMinutes { get; set; }
    public Guid? AssignedToId { get; set; }
    public EntityType? RelatedEntityType { get; set; }
    public Guid? LeadId { get; set; }
    public Guid? ContactId { get; set; }
    public Guid? AccountId { get; set; }
    public Guid? OpportunityId { get; set; }

    public User? AssignedTo { get; set; }
    public Lead? Lead { get; set; }
    public Contact? Contact { get; set; }
    public Account? Account { get; set; }
    public Opportunity? Opportunity { get; set; }
}
