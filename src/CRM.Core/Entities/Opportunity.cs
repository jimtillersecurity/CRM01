namespace CRM.Core.Entities;

public class Opportunity : BaseEntity
{
    public string Name { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public int Probability { get; set; }
    public DateTime? CloseDate { get; set; }
    public Guid? AccountId { get; set; }
    public Guid? AssignedToId { get; set; }
    public Guid? StageId { get; set; }
    public string? Description { get; set; }
    public string? NextStep { get; set; }
    public string? LossReason { get; set; }
    public DateTime? WonAt { get; set; }
    public DateTime? LostAt { get; set; }
    public Guid? LeadSourceId { get; set; }

    public Account? Account { get; set; }
    public User? AssignedTo { get; set; }
    public SalesStage? Stage { get; set; }
    public ICollection<OpportunityContact> OpportunityContacts { get; set; } = new List<OpportunityContact>();
    public ICollection<Activity> Activities { get; set; } = new List<Activity>();
    public ICollection<StageTransition> StageTransitions { get; set; } = new List<StageTransition>();
    public ICollection<EntityTag> EntityTags { get; set; } = new List<EntityTag>();
    public ICollection<CustomFieldValue> CustomFieldValues { get; set; } = new List<CustomFieldValue>();
    public ICollection<Document> Documents { get; set; } = new List<Document>();
}
