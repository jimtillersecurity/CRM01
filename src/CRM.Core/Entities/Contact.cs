namespace CRM.Core.Entities;

public class Contact : BaseEntity
{
    public string FirstName { get; set; } = string.Empty;
    public string LastName { get; set; } = string.Empty;
    public string? Email { get; set; }
    public string? Phone { get; set; }
    public string? MobilePhone { get; set; }
    public string? Title { get; set; }
    public string? Department { get; set; }
    public Guid? AccountId { get; set; }
    public Guid? AssignedToId { get; set; }
    public string? Address { get; set; }
    public string? City { get; set; }
    public string? State { get; set; }
    public string? ZipCode { get; set; }
    public string? Notes { get; set; }
    public DateTime? LastContactedAt { get; set; }

    public Account? Account { get; set; }
    public User? AssignedTo { get; set; }
    public ICollection<OpportunityContact> OpportunityContacts { get; set; } = new List<OpportunityContact>();
    public ICollection<Activity> Activities { get; set; } = new List<Activity>();
    public ICollection<EntityTag> EntityTags { get; set; } = new List<EntityTag>();
    public ICollection<CustomFieldValue> CustomFieldValues { get; set; } = new List<CustomFieldValue>();
}
