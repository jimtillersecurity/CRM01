using System.ComponentModel.DataAnnotations;
using CRM.Core.Enums;

namespace CRM.Shared.DTOs;

public class ActivityDto
{
    public Guid Id { get; set; }
    public ActivityType Type { get; set; }
    public string Subject { get; set; } = string.Empty;
    public string? Description { get; set; }
    public DateTime? DueDate { get; set; }
    public DateTime? CompletedAt { get; set; }
    public bool IsCompleted { get; set; }
    public int? DurationMinutes { get; set; }
    public Guid? AssignedToId { get; set; }
    public string? AssignedToName { get; set; }
    public EntityType? RelatedEntityType { get; set; }
    public Guid? LeadId { get; set; }
    public Guid? ContactId { get; set; }
    public Guid? AccountId { get; set; }
    public Guid? OpportunityId { get; set; }
    public DateTime CreatedAt { get; set; }
    public string? CreatedByName { get; set; }
}

public class CreateActivityDto
{
    [Required]
    public ActivityType Type { get; set; }

    [Required]
    [StringLength(200)]
    public string Subject { get; set; } = string.Empty;

    public string? Description { get; set; }
    public DateTime? DueDate { get; set; }

    [Range(0, 1440)]
    public int? DurationMinutes { get; set; }

    public Guid? AssignedToId { get; set; }
    public EntityType? RelatedEntityType { get; set; }
    public Guid? LeadId { get; set; }
    public Guid? ContactId { get; set; }
    public Guid? AccountId { get; set; }
    public Guid? OpportunityId { get; set; }
}
