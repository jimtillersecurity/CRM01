using CRM.Core.Enums;

namespace CRM.Core.Entities;

public class EntityTag
{
    public Guid TagId { get; set; }
    public EntityType EntityType { get; set; }
    public Guid EntityId { get; set; }

    public Tag Tag { get; set; } = null!;
}
