using CRM.Core.Enums;

namespace CRM.Core.Entities;

public class Quota : BaseEntity
{
    public Guid UserId { get; set; }
    public PeriodType PeriodType { get; set; }
    public int PeriodYear { get; set; }
    public int PeriodNumber { get; set; }
    public decimal TargetAmount { get; set; }

    public User User { get; set; } = null!;
}
