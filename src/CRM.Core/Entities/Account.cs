using CRM.Core.Enums;

namespace CRM.Core.Entities;

public class Account : BaseEntity
{
    public string Name { get; set; } = string.Empty;
    public string? Website { get; set; }
    public string? Industry { get; set; }
    public string? Phone { get; set; }
    public AccountTier Tier { get; set; }
    public decimal? AnnualRevenue { get; set; }
    public int? EmployeeCount { get; set; }
    public string? Address { get; set; }
    public string? City { get; set; }
    public string? State { get; set; }
    public string? ZipCode { get; set; }
    public string? Description { get; set; }
    public Guid? ParentAccountId { get; set; }
    public Guid? AssignedToId { get; set; }

    public Account? ParentAccount { get; set; }
    public User? AssignedTo { get; set; }
    public ICollection<Account> ChildAccounts { get; set; } = new List<Account>();
    public ICollection<Contact> Contacts { get; set; } = new List<Contact>();
    public ICollection<Opportunity> Opportunities { get; set; } = new List<Opportunity>();
    public ICollection<Activity> Activities { get; set; } = new List<Activity>();
    public ICollection<EntityTag> EntityTags { get; set; } = new List<EntityTag>();
    public ICollection<CustomFieldValue> CustomFieldValues { get; set; } = new List<CustomFieldValue>();
    public ICollection<Document> Documents { get; set; } = new List<Document>();
}
