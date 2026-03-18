using CRM.Core.Enums;

namespace CRM.Core.Entities;

public class Document : BaseEntity
{
    public string FileName { get; set; } = string.Empty;
    public string ContentType { get; set; } = string.Empty;
    public long FileSizeBytes { get; set; }
    public string StoragePath { get; set; } = string.Empty;
    public EntityType EntityType { get; set; }
    public Guid EntityId { get; set; }
    public string? Description { get; set; }

    public Account? Account { get; set; }
    public Opportunity? Opportunity { get; set; }
}
