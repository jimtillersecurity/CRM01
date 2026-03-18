using CRM.Core.Entities;
using CRM.Core.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace CRM.Infrastructure.Data;

public class CrmDbContext : DbContext
{
    private readonly ICurrentUserService _currentUserService;

    public CrmDbContext(DbContextOptions<CrmDbContext> options, ICurrentUserService currentUserService)
        : base(options)
    {
        _currentUserService = currentUserService;
    }

    public DbSet<User> Users => Set<User>();
    public DbSet<Team> Teams => Set<Team>();
    public DbSet<Lead> Leads => Set<Lead>();
    public DbSet<Contact> Contacts => Set<Contact>();
    public DbSet<Account> Accounts => Set<Account>();
    public DbSet<Opportunity> Opportunities => Set<Opportunity>();
    public DbSet<SalesStage> SalesStages => Set<SalesStage>();
    public DbSet<Activity> Activities => Set<Activity>();
    public DbSet<Quota> Quotas => Set<Quota>();
    public DbSet<StageTransition> StageTransitions => Set<StageTransition>();
    public DbSet<CustomField> CustomFields => Set<CustomField>();
    public DbSet<CustomFieldValue> CustomFieldValues => Set<CustomFieldValue>();
    public DbSet<Tag> Tags => Set<Tag>();
    public DbSet<EntityTag> EntityTags => Set<EntityTag>();
    public DbSet<Notification> Notifications => Set<Notification>();
    public DbSet<SystemSetting> SystemSettings => Set<SystemSetting>();
    public DbSet<Document> Documents => Set<Document>();
    public DbSet<PicklistOption> PicklistOptions => Set<PicklistOption>();
    public DbSet<AuditLog> AuditLogs => Set<AuditLog>();
    public DbSet<OpportunityContact> OpportunityContacts => Set<OpportunityContact>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // Global soft-delete query filters for all BaseEntity derivatives
        modelBuilder.Entity<User>().HasQueryFilter(e => !e.IsDeleted);
        modelBuilder.Entity<Team>().HasQueryFilter(e => !e.IsDeleted);
        modelBuilder.Entity<Lead>().HasQueryFilter(e => !e.IsDeleted);
        modelBuilder.Entity<Contact>().HasQueryFilter(e => !e.IsDeleted);
        modelBuilder.Entity<Account>().HasQueryFilter(e => !e.IsDeleted);
        modelBuilder.Entity<Opportunity>().HasQueryFilter(e => !e.IsDeleted);
        modelBuilder.Entity<SalesStage>().HasQueryFilter(e => !e.IsDeleted);
        modelBuilder.Entity<Activity>().HasQueryFilter(e => !e.IsDeleted);
        modelBuilder.Entity<Quota>().HasQueryFilter(e => !e.IsDeleted);
        modelBuilder.Entity<StageTransition>().HasQueryFilter(e => !e.IsDeleted);
        modelBuilder.Entity<CustomField>().HasQueryFilter(e => !e.IsDeleted);
        modelBuilder.Entity<CustomFieldValue>().HasQueryFilter(e => !e.IsDeleted);
        modelBuilder.Entity<Tag>().HasQueryFilter(e => !e.IsDeleted);
        modelBuilder.Entity<Notification>().HasQueryFilter(e => !e.IsDeleted);
        modelBuilder.Entity<Document>().HasQueryFilter(e => !e.IsDeleted);
        modelBuilder.Entity<PicklistOption>().HasQueryFilter(e => !e.IsDeleted);

        // User -> Team (optional)
        modelBuilder.Entity<User>()
            .HasOne(u => u.Team)
            .WithMany(t => t.Members)
            .HasForeignKey(u => u.TeamId)
            .OnDelete(DeleteBehavior.SetNull);

        // Team.ManagerId -> User (optional, restrict to avoid cycles)
        modelBuilder.Entity<Team>()
            .HasOne(t => t.Manager)
            .WithMany()
            .HasForeignKey(t => t.ManagerId)
            .OnDelete(DeleteBehavior.Restrict);

        // Lead -> User (optional, restrict)
        modelBuilder.Entity<Lead>()
            .HasOne(l => l.AssignedTo)
            .WithMany(u => u.AssignedLeads)
            .HasForeignKey(l => l.AssignedToId)
            .OnDelete(DeleteBehavior.Restrict);

        // Lead -> Converted entities (optional)
        modelBuilder.Entity<Lead>()
            .HasOne(l => l.ConvertedContact)
            .WithMany()
            .HasForeignKey(l => l.ConvertedContactId)
            .OnDelete(DeleteBehavior.SetNull);

        modelBuilder.Entity<Lead>()
            .HasOne(l => l.ConvertedAccount)
            .WithMany()
            .HasForeignKey(l => l.ConvertedAccountId)
            .OnDelete(DeleteBehavior.SetNull);

        modelBuilder.Entity<Lead>()
            .HasOne(l => l.ConvertedOpportunity)
            .WithMany()
            .HasForeignKey(l => l.ConvertedOpportunityId)
            .OnDelete(DeleteBehavior.SetNull);

        // Contact -> Account (optional)
        modelBuilder.Entity<Contact>()
            .HasOne(c => c.Account)
            .WithMany(a => a.Contacts)
            .HasForeignKey(c => c.AccountId)
            .OnDelete(DeleteBehavior.SetNull);

        // Contact -> User (restrict)
        modelBuilder.Entity<Contact>()
            .HasOne(c => c.AssignedTo)
            .WithMany()
            .HasForeignKey(c => c.AssignedToId)
            .OnDelete(DeleteBehavior.Restrict);

        // Account -> Account self-referencing (optional)
        modelBuilder.Entity<Account>()
            .HasOne(a => a.ParentAccount)
            .WithMany(a => a.ChildAccounts)
            .HasForeignKey(a => a.ParentAccountId)
            .OnDelete(DeleteBehavior.Restrict);

        // Account -> User (restrict)
        modelBuilder.Entity<Account>()
            .HasOne(a => a.AssignedTo)
            .WithMany()
            .HasForeignKey(a => a.AssignedToId)
            .OnDelete(DeleteBehavior.Restrict);

        // Opportunity -> Account
        modelBuilder.Entity<Opportunity>()
            .HasOne(o => o.Account)
            .WithMany(a => a.Opportunities)
            .HasForeignKey(o => o.AccountId)
            .OnDelete(DeleteBehavior.SetNull);

        // Opportunity -> User (restrict)
        modelBuilder.Entity<Opportunity>()
            .HasOne(o => o.AssignedTo)
            .WithMany(u => u.AssignedOpportunities)
            .HasForeignKey(o => o.AssignedToId)
            .OnDelete(DeleteBehavior.Restrict);

        // Opportunity -> SalesStage
        modelBuilder.Entity<Opportunity>()
            .HasOne(o => o.Stage)
            .WithMany(s => s.Opportunities)
            .HasForeignKey(o => o.StageId)
            .OnDelete(DeleteBehavior.Restrict);

        // Opportunity.Amount precision
        modelBuilder.Entity<Opportunity>()
            .Property(o => o.Amount)
            .HasPrecision(18, 2);

        // Activity relationships (all optional, restrict delete)
        modelBuilder.Entity<Activity>()
            .HasOne(a => a.AssignedTo)
            .WithMany(u => u.Activities)
            .HasForeignKey(a => a.AssignedToId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<Activity>()
            .HasOne(a => a.Lead)
            .WithMany(l => l.Activities)
            .HasForeignKey(a => a.LeadId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<Activity>()
            .HasOne(a => a.Contact)
            .WithMany(c => c.Activities)
            .HasForeignKey(a => a.ContactId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<Activity>()
            .HasOne(a => a.Account)
            .WithMany(a => a.Activities)
            .HasForeignKey(a => a.AccountId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<Activity>()
            .HasOne(a => a.Opportunity)
            .WithMany(o => o.Activities)
            .HasForeignKey(a => a.OpportunityId)
            .OnDelete(DeleteBehavior.Restrict);

        // OpportunityContact - composite key
        modelBuilder.Entity<OpportunityContact>()
            .HasKey(oc => new { oc.OpportunityId, oc.ContactId });

        modelBuilder.Entity<OpportunityContact>()
            .HasOne(oc => oc.Opportunity)
            .WithMany(o => o.OpportunityContacts)
            .HasForeignKey(oc => oc.OpportunityId)
            .OnDelete(DeleteBehavior.Cascade);

        modelBuilder.Entity<OpportunityContact>()
            .HasOne(oc => oc.Contact)
            .WithMany(c => c.OpportunityContacts)
            .HasForeignKey(oc => oc.ContactId)
            .OnDelete(DeleteBehavior.Restrict);

        // Quota -> User
        modelBuilder.Entity<Quota>()
            .HasOne(q => q.User)
            .WithMany(u => u.Quotas)
            .HasForeignKey(q => q.UserId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<Quota>()
            .Property(q => q.TargetAmount)
            .HasPrecision(18, 2);

        // StageTransition -> Opportunity
        modelBuilder.Entity<StageTransition>()
            .HasOne(st => st.Opportunity)
            .WithMany(o => o.StageTransitions)
            .HasForeignKey(st => st.OpportunityId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<StageTransition>()
            .HasOne(st => st.FromStage)
            .WithMany()
            .HasForeignKey(st => st.FromStageId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<StageTransition>()
            .HasOne(st => st.ToStage)
            .WithMany()
            .HasForeignKey(st => st.ToStageId)
            .OnDelete(DeleteBehavior.Restrict);

        // EntityTag - composite unique index, use Id as PK (no Id on EntityTag, so use composite key)
        modelBuilder.Entity<EntityTag>()
            .HasKey(et => new { et.EntityType, et.EntityId, et.TagId });

        modelBuilder.Entity<EntityTag>()
            .HasOne(et => et.Tag)
            .WithMany(t => t.EntityTags)
            .HasForeignKey(et => et.TagId)
            .OnDelete(DeleteBehavior.Cascade);

        // CustomFieldValue - unique index on EntityType + EntityId + CustomFieldId
        modelBuilder.Entity<CustomFieldValue>()
            .HasIndex(cfv => new { cfv.EntityType, cfv.EntityId, cfv.CustomFieldId })
            .IsUnique();

        modelBuilder.Entity<CustomFieldValue>()
            .HasOne(cfv => cfv.CustomField)
            .WithMany(cf => cf.CustomFieldValues)
            .HasForeignKey(cfv => cfv.CustomFieldId)
            .OnDelete(DeleteBehavior.Restrict);

        // PicklistOption -> CustomField
        modelBuilder.Entity<PicklistOption>()
            .HasOne(po => po.CustomField)
            .WithMany(cf => cf.PicklistOptions)
            .HasForeignKey(po => po.CustomFieldId)
            .OnDelete(DeleteBehavior.Cascade);

        // AuditLog -> User (restrict)
        modelBuilder.Entity<AuditLog>()
            .HasOne(al => al.User)
            .WithMany()
            .HasForeignKey(al => al.UserId)
            .OnDelete(DeleteBehavior.Restrict);

        // Notification -> User (restrict)
        modelBuilder.Entity<Notification>()
            .HasOne(n => n.User)
            .WithMany(u => u.Notifications)
            .HasForeignKey(n => n.UserId)
            .OnDelete(DeleteBehavior.Restrict);

        // SystemSetting - unique key on Key
        modelBuilder.Entity<SystemSetting>()
            .HasIndex(s => s.Key)
            .IsUnique();
    }

    public override async Task<int> SaveChangesAsync(CancellationToken cancellationToken = default)
    {
        var now = DateTime.UtcNow;
        var userId = _currentUserService.IsAuthenticated ? _currentUserService.UserId : Guid.Empty;

        foreach (var entry in ChangeTracker.Entries<BaseEntity>())
        {
            switch (entry.State)
            {
                case EntityState.Added:
                    entry.Entity.CreatedAt = now;
                    entry.Entity.CreatedBy = userId;
                    break;

                case EntityState.Modified:
                    entry.Entity.UpdatedAt = now;
                    entry.Entity.UpdatedBy = userId;
                    break;
            }
        }

        return await base.SaveChangesAsync(cancellationToken);
    }
}
