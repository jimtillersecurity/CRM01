using CRM.Core.Entities;

namespace CRM.Core.Interfaces;

public interface IUnitOfWork : IDisposable
{
    IRepository<User> Users { get; }
    IRepository<Team> Teams { get; }
    IRepository<Lead> Leads { get; }
    IRepository<Contact> Contacts { get; }
    IRepository<Account> Accounts { get; }
    IRepository<Opportunity> Opportunities { get; }
    IRepository<SalesStage> SalesStages { get; }
    IRepository<Activity> Activities { get; }
    IRepository<Quota> Quotas { get; }
    IRepository<StageTransition> StageTransitions { get; }
    IRepository<CustomField> CustomFields { get; }
    IRepository<CustomFieldValue> CustomFieldValues { get; }
    IRepository<Tag> Tags { get; }
    IRepository<EntityTag> EntityTags { get; }
    IRepository<Notification> Notifications { get; }
    IRepository<SystemSetting> SystemSettings { get; }
    IRepository<Document> Documents { get; }
    IRepository<PicklistOption> PicklistOptions { get; }
    IRepository<AuditLog> AuditLogs { get; }
    Task<int> SaveChangesAsync();
}
