using CRM.Core.Enums;

namespace CRM.Core.Entities;

public class OpportunityContact
{
    public Guid OpportunityId { get; set; }
    public Guid ContactId { get; set; }
    public ContactRole Role { get; set; }
    public bool IsPrimary { get; set; }

    public Opportunity Opportunity { get; set; } = null!;
    public Contact Contact { get; set; } = null!;
}
