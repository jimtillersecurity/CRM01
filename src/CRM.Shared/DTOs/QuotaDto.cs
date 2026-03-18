using System.ComponentModel.DataAnnotations;
using CRM.Core.Enums;

namespace CRM.Shared.DTOs;

public class QuotaDto
{
    public Guid Id { get; set; }
    public Guid UserId { get; set; }
    public string? UserName { get; set; }
    public PeriodType PeriodType { get; set; }
    public int PeriodYear { get; set; }
    public int PeriodNumber { get; set; }
    public decimal TargetAmount { get; set; }
    public decimal ActualAmount { get; set; }
    public decimal AttainmentPercentage => TargetAmount > 0 ? ActualAmount / TargetAmount * 100m : 0m;
}

public class CreateQuotaDto
{
    [Required]
    public Guid UserId { get; set; }

    [Required]
    public PeriodType PeriodType { get; set; }

    [Required]
    [Range(2020, 2100)]
    public int PeriodYear { get; set; }

    [Required]
    [Range(1, 12)]
    public int PeriodNumber { get; set; }

    [Required]
    [Range(0, double.MaxValue)]
    public decimal TargetAmount { get; set; }
}
