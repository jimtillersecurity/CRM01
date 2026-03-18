using System.ComponentModel.DataAnnotations;

namespace CRM.Shared.DTOs;

public class OpportunityDto
{
    public Guid Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public int Probability { get; set; }
    public DateTime? CloseDate { get; set; }
    public Guid? AccountId { get; set; }
    public string? AccountName { get; set; }
    public Guid? AssignedToId { get; set; }
    public string? AssignedToName { get; set; }
    public Guid? StageId { get; set; }
    public string? StageName { get; set; }
    public string? Description { get; set; }
    public string? NextStep { get; set; }
    public string? LossReason { get; set; }
    public DateTime? WonAt { get; set; }
    public DateTime? LostAt { get; set; }
    public decimal WeightedAmount => Amount * Probability / 100m;
    public DateTime CreatedAt { get; set; }
    public DateTime? UpdatedAt { get; set; }
    public List<string> Tags { get; set; } = new();
    public List<ContactDto> Contacts { get; set; } = new();
}

public class CreateOpportunityDto
{
    [Required]
    [StringLength(200)]
    public string Name { get; set; } = string.Empty;

    [Required]
    [Range(0, double.MaxValue)]
    public decimal Amount { get; set; }

    [Range(0, 100)]
    public int Probability { get; set; }

    public DateTime? CloseDate { get; set; }

    public Guid? AccountId { get; set; }
    public Guid? AssignedToId { get; set; }

    [Required]
    public Guid StageId { get; set; }

    public string? Description { get; set; }
    public string? NextStep { get; set; }
}

public class UpdateOpportunityDto
{
    [StringLength(200)]
    public string? Name { get; set; }

    [Range(0, double.MaxValue)]
    public decimal? Amount { get; set; }

    [Range(0, 100)]
    public int? Probability { get; set; }

    public DateTime? CloseDate { get; set; }
    public Guid? AccountId { get; set; }
    public Guid? AssignedToId { get; set; }
    public Guid? StageId { get; set; }
    public string? Description { get; set; }
    public string? NextStep { get; set; }
    public string? LossReason { get; set; }
}
