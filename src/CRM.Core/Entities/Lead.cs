using CRM.Core.Enums;

namespace CRM.Core.Entities;

public class Lead : BaseEntity
{
    public string FirstName { get; set; } = string.Empty;
    public string LastName { get; set; } = string.Empty;
    public string? Email { get; set; }
    public string? Phone { get; set; }
    public string? Company { get; set; }
    public string? Title { get; set; }
    public LeadSource Source { get; set; }
    public LeadStatus Status { get; set; } = LeadStatus.New;
    public int? Score { get; set; }
    public Guid? AssignedToId { get; set; }
    public Guid? ConvertedContactId { get; set; }
    public Guid? ConvertedAccountId { get; set; }
    public Guid? ConvertedOpportunityId { get; set; }
    public DateTime? ConvertedAt { get; set; }
    public string? Notes { get; set; }
    public string? Address { get; set; }
    public string? City { get; set; }
    public string? State { get; set; }
    public string? ZipCode { get; set; }

    public User? AssignedTo { get; set; }
    public Contact? ConvertedContact { get; set; }
    public Account? ConvertedAccount { get; set; }
    public Opportunity? ConvertedOpportunity { get; set; }
    public ICollection<Activity> Activities { get; set; } = new List<Activity>();
    public ICollection<EntityTag> EntityTags { get; set; } = new List<EntityTag>();
    public ICollection<CustomFieldValue> CustomFieldValues { get; set; } = new List<CustomFieldValue>();
}
