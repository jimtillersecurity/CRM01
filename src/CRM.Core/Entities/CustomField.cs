using CRM.Core.Enums;

namespace CRM.Core.Entities;

public class CustomField : BaseEntity
{
    public string FieldName { get; set; } = string.Empty;
    public string Label { get; set; } = string.Empty;
    public CustomFieldType FieldType { get; set; }
    public EntityType EntityType { get; set; }
    public bool IsRequired { get; set; }
    public int DisplayOrder { get; set; }
    public string? DefaultValue { get; set; }

    public ICollection<CustomFieldValue> CustomFieldValues { get; set; } = new List<CustomFieldValue>();
    public ICollection<PicklistOption> PicklistOptions { get; set; } = new List<PicklistOption>();
}
