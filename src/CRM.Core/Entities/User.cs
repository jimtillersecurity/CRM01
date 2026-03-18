using CRM.Core.Enums;

namespace CRM.Core.Entities;

public class User : BaseEntity
{
    public string AzureAdObjectId { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string FirstName { get; set; } = string.Empty;
    public string LastName { get; set; } = string.Empty;
    public string DisplayName { get; set; } = string.Empty;
    public UserRole Role { get; set; }
    public Guid? TeamId { get; set; }
    public bool IsActive { get; set; } = true;
    public DateTime? LastLoginAt { get; set; }

    public Team? Team { get; set; }
    public ICollection<Lead> AssignedLeads { get; set; } = new List<Lead>();
    public ICollection<Opportunity> AssignedOpportunities { get; set; } = new List<Opportunity>();
    public ICollection<Activity> Activities { get; set; } = new List<Activity>();
    public ICollection<Quota> Quotas { get; set; } = new List<Quota>();
    public ICollection<Notification> Notifications { get; set; } = new List<Notification>();
}
