using CRM.Core.Enums;

namespace CRM.Core.Entities;

public class AuditLog
{
    public Guid Id { get; set; }
    public EntityType EntityType { get; set; }
    public Guid EntityId { get; set; }
    public string Action { get; set; } = string.Empty;
    public string? ChangedFields { get; set; }
    public string? OldValues { get; set; }
    public string? NewValues { get; set; }
    public Guid UserId { get; set; }
    public DateTime Timestamp { get; set; }

    public User User { get; set; } = null!;
}
