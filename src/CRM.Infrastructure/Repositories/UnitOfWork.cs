using CRM.Core.Entities;
using CRM.Core.Interfaces;
using CRM.Infrastructure.Data;

namespace CRM.Infrastructure.Repositories;

public class UnitOfWork : IUnitOfWork
{
    private readonly CrmDbContext _context;
    private bool _disposed;

    private IRepository<User>? _users;
    private IRepository<Team>? _teams;
    private IRepository<Lead>? _leads;
    private IRepository<Contact>? _contacts;
    private IRepository<Account>? _accounts;
    private IRepository<Opportunity>? _opportunities;
    private IRepository<SalesStage>? _salesStages;
    private IRepository<Activity>? _activities;
    private IRepository<Quota>? _quotas;
    private IRepository<StageTransition>? _stageTransitions;
    private IRepository<CustomField>? _customFields;
    private IRepository<CustomFieldValue>? _customFieldValues;
    private IRepository<Tag>? _tags;
    private IRepository<EntityTag>? _entityTags;
    private IRepository<Notification>? _notifications;
    private IRepository<SystemSetting>? _systemSettings;
    private IRepository<Document>? _documents;
    private IRepository<PicklistOption>? _picklistOptions;
    private IRepository<AuditLog>? _auditLogs;

    public UnitOfWork(CrmDbContext context)
    {
        _context = context;
    }

    public IRepository<User> Users => _users ??= new Repository<User>(_context);
    public IRepository<Team> Teams => _teams ??= new Repository<Team>(_context);
    public IRepository<Lead> Leads => _leads ??= new Repository<Lead>(_context);
    public IRepository<Contact> Contacts => _contacts ??= new Repository<Contact>(_context);
    public IRepository<Account> Accounts => _accounts ??= new Repository<Account>(_context);
    public IRepository<Opportunity> Opportunities => _opportunities ??= new Repository<Opportunity>(_context);
    public IRepository<SalesStage> SalesStages => _salesStages ??= new Repository<SalesStage>(_context);
    public IRepository<Activity> Activities => _activities ??= new Repository<Activity>(_context);
    public IRepository<Quota> Quotas => _quotas ??= new Repository<Quota>(_context);
    public IRepository<StageTransition> StageTransitions => _stageTransitions ??= new Repository<StageTransition>(_context);
    public IRepository<CustomField> CustomFields => _customFields ??= new Repository<CustomField>(_context);
    public IRepository<CustomFieldValue> CustomFieldValues => _customFieldValues ??= new Repository<CustomFieldValue>(_context);
    public IRepository<Tag> Tags => _tags ??= new Repository<Tag>(_context);
    public IRepository<EntityTag> EntityTags => _entityTags ??= new Repository<EntityTag>(_context);
    public IRepository<Notification> Notifications => _notifications ??= new Repository<Notification>(_context);
    public IRepository<SystemSetting> SystemSettings => _systemSettings ??= new Repository<SystemSetting>(_context);
    public IRepository<Document> Documents => _documents ??= new Repository<Document>(_context);
    public IRepository<PicklistOption> PicklistOptions => _picklistOptions ??= new Repository<PicklistOption>(_context);
    public IRepository<AuditLog> AuditLogs => _auditLogs ??= new Repository<AuditLog>(_context);

    public async Task<int> SaveChangesAsync()
    {
        return await _context.SaveChangesAsync();
    }

    protected virtual void Dispose(bool disposing)
    {
        if (!_disposed)
        {
            if (disposing)
            {
                _context.Dispose();
            }
            _disposed = true;
        }
    }

    public void Dispose()
    {
        Dispose(true);
        GC.SuppressFinalize(this);
    }
}
