namespace CRM.Core.Entities;

public class PicklistOption : BaseEntity
{
    public Guid CustomFieldId { get; set; }
    public string Label { get; set; } = string.Empty;
    public string Value { get; set; } = string.Empty;
    public int DisplayOrder { get; set; }
    public bool IsActive { get; set; } = true;

    public CustomField CustomField { get; set; } = null!;
}
