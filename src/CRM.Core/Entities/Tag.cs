namespace CRM.Core.Entities;

public class Tag : BaseEntity
{
    public string Name { get; set; } = string.Empty;
    public string? Color { get; set; }

    public ICollection<EntityTag> EntityTags { get; set; } = new List<EntityTag>();
}
