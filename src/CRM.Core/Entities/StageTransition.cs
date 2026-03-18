namespace CRM.Core.Entities;

public class StageTransition : BaseEntity
{
    public Guid OpportunityId { get; set; }
    public Guid FromStageId { get; set; }
    public Guid ToStageId { get; set; }
    public DateTime TransitionDate { get; set; }
    public int DaysInPreviousStage { get; set; }

    public Opportunity Opportunity { get; set; } = null!;
    public SalesStage FromStage { get; set; } = null!;
    public SalesStage ToStage { get; set; } = null!;
}
