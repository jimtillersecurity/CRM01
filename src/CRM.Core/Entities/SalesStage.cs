namespace CRM.Core.Entities;

public class SalesStage : BaseEntity
{
    public string Name { get; set; } = string.Empty;
    public int DisplayOrder { get; set; }
    public int DefaultProbability { get; set; }
    public bool IsWonStage { get; set; }
    public bool IsLostStage { get; set; }
    public string? Description { get; set; }

    public ICollection<Opportunity> Opportunities { get; set; } = new List<Opportunity>();
}
