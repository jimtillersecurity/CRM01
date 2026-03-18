using CRM.Core.Enums;

namespace CRM.Core.Interfaces;

public interface IAuditService
{
    Task LogAsync(
        EntityType entityType,
        Guid entityId,
        string action,
        string? changedFields,
        string? oldValues,
        string? newValues,
        Guid userId);
}
