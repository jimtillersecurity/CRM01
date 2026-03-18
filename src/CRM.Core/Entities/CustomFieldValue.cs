using CRM.Core.Enums;

namespace CRM.Core.Entities;

public class CustomFieldValue : BaseEntity
{
    public Guid CustomFieldId { get; set; }
    public EntityType EntityType { get; set; }
    public Guid EntityId { get; set; }
    public string? Value { get; set; }

    public CustomField CustomField { get; set; } = null!;
}
