using CRM.Core.Entities;
using CRM.Core.Enums;
using CRM.Core.Interfaces;
using CRM.Infrastructure.Data;

namespace CRM.Infrastructure.Services;

public class AuditService : IAuditService
{
    private readonly CrmDbContext _context;

    public AuditService(CrmDbContext context)
    {
        _context = context;
    }

    public async Task LogAsync(
        EntityType entityType,
        Guid entityId,
        string action,
        string? changedFields,
        string? oldValues,
        string? newValues,
        Guid userId)
    {
        var auditLog = new AuditLog
        {
            Id = Guid.NewGuid(),
            EntityType = entityType,
            EntityId = entityId,
            Action = action,
            ChangedFields = changedFields,
            OldValues = oldValues,
            NewValues = newValues,
            UserId = userId,
            Timestamp = DateTime.UtcNow
        };

        await _context.AuditLogs.AddAsync(auditLog);
        await _context.SaveChangesAsync();
    }
}
