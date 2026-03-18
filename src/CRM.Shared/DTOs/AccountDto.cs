using System.ComponentModel.DataAnnotations;
using CRM.Core.Enums;

namespace CRM.Shared.DTOs;

public class AccountDto
{
    public Guid Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string? Website { get; set; }
    public string? Industry { get; set; }
    public string? Phone { get; set; }
    public AccountTier Tier { get; set; }
    public decimal? AnnualRevenue { get; set; }
    public int? EmployeeCount { get; set; }
    public string? Address { get; set; }
    public string? City { get; set; }
    public string? State { get; set; }
    public string? ZipCode { get; set; }
    public string? Description { get; set; }
    public Guid? ParentAccountId { get; set; }
    public string? ParentAccountName { get; set; }
    public Guid? AssignedToId { get; set; }
    public string? AssignedToName { get; set; }
    public int ContactCount { get; set; }
    public int OpportunityCount { get; set; }
    public decimal TotalOpportunityValue { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime? UpdatedAt { get; set; }
    public List<string> Tags { get; set; } = new();
}

public class CreateAccountDto
{
    [Required]
    [StringLength(200)]
    public string Name { get; set; } = string.Empty;

    [Url]
    [StringLength(500)]
    public string? Website { get; set; }

    [StringLength(100)]
    public string? Industry { get; set; }

    [Phone]
    [StringLength(20)]
    public string? Phone { get; set; }

    [Required]
    public AccountTier Tier { get; set; }

    [Range(0, double.MaxValue)]
    public decimal? AnnualRevenue { get; set; }

    [Range(0, int.MaxValue)]
    public int? EmployeeCount { get; set; }

    [StringLength(500)]
    public string? Address { get; set; }

    [StringLength(100)]
    public string? City { get; set; }

    [StringLength(50)]
    public string? State { get; set; }

    [StringLength(20)]
    public string? ZipCode { get; set; }

    public string? Description { get; set; }
    public Guid? ParentAccountId { get; set; }
    public Guid? AssignedToId { get; set; }
}

public class UpdateAccountDto
{
    [StringLength(200)]
    public string? Name { get; set; }

    [Url]
    [StringLength(500)]
    public string? Website { get; set; }

    [StringLength(100)]
    public string? Industry { get; set; }

    [Phone]
    [StringLength(20)]
    public string? Phone { get; set; }

    public AccountTier? Tier { get; set; }

    [Range(0, double.MaxValue)]
    public decimal? AnnualRevenue { get; set; }

    [Range(0, int.MaxValue)]
    public int? EmployeeCount { get; set; }

    [StringLength(500)]
    public string? Address { get; set; }

    [StringLength(100)]
    public string? City { get; set; }

    [StringLength(50)]
    public string? State { get; set; }

    [StringLength(20)]
    public string? ZipCode { get; set; }

    public string? Description { get; set; }
    public Guid? ParentAccountId { get; set; }
    public Guid? AssignedToId { get; set; }
}
