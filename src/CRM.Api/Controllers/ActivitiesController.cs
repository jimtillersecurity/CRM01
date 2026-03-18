using CRM.Core.Entities;
using CRM.Core.Enums;
using CRM.Core.Interfaces;
using CRM.Shared.DTOs;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace CRM.Api.Controllers;

public class ActivitiesController : BaseApiController
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly ICurrentUserService _currentUser;

    public ActivitiesController(IUnitOfWork unitOfWork, ICurrentUserService currentUser)
    {
        _unitOfWork = unitOfWork;
        _currentUser = currentUser;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll(
        [FromQuery] EntityType? entityType = null,
        [FromQuery] Guid? entityId = null,
        [FromQuery] Guid? assignedTo = null,
        [FromQuery] bool? isCompleted = null,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20)
    {
        var query = _unitOfWork.Activities.Query()
            .Include(a => a.AssignedTo)
            .AsQueryable();

        if (entityType.HasValue)
            query = query.Where(a => a.RelatedEntityType == entityType.Value);

        if (entityId.HasValue)
        {
            query = query.Where(a =>
                a.LeadId == entityId.Value ||
                a.ContactId == entityId.Value ||
                a.AccountId == entityId.Value ||
                a.OpportunityId == entityId.Value);
        }

        if (assignedTo.HasValue)
            query = query.Where(a => a.AssignedToId == assignedTo.Value);

        if (isCompleted.HasValue)
            query = query.Where(a => a.IsCompleted == isCompleted.Value);

        var totalCount = await query.CountAsync();

        var items = await query
            .OrderByDescending(a => a.CreatedAt)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync();

        var dtos = items.Select(MapToDto).ToList();
        var result = new PaginatedResult<ActivityDto>(dtos, totalCount, page, pageSize);

        return OkResponse(result);
    }

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetById(Guid id)
    {
        var activity = await _unitOfWork.Activities.Query()
            .Include(a => a.AssignedTo)
            .FirstOrDefaultAsync(a => a.Id == id);

        if (activity is null)
            return NotFoundResponse("Activity not found.");

        return OkResponse(MapToDto(activity));
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateActivityDto dto)
    {
        var activity = new Activity
        {
            Id = Guid.NewGuid(),
            Type = dto.Type,
            Subject = dto.Subject,
            Description = dto.Description,
            DueDate = dto.DueDate,
            DurationMinutes = dto.DurationMinutes,
            AssignedToId = dto.AssignedToId,
            RelatedEntityType = dto.RelatedEntityType,
            LeadId = dto.LeadId,
            ContactId = dto.ContactId,
            AccountId = dto.AccountId,
            OpportunityId = dto.OpportunityId
        };

        await _unitOfWork.Activities.AddAsync(activity);
        await _unitOfWork.SaveChangesAsync();

        return CreatedResponse(nameof(GetById), new { id = activity.Id }, MapToDto(activity));
    }

    [HttpPut("{id:guid}")]
    public async Task<IActionResult> Update(Guid id, [FromBody] CreateActivityDto dto)
    {
        var activity = await _unitOfWork.Activities.GetByIdAsync(id);
        if (activity is null)
            return NotFoundResponse("Activity not found.");

        activity.Type = dto.Type;
        activity.Subject = dto.Subject;
        activity.Description = dto.Description;
        activity.DueDate = dto.DueDate;
        activity.DurationMinutes = dto.DurationMinutes;
        activity.AssignedToId = dto.AssignedToId;
        activity.RelatedEntityType = dto.RelatedEntityType;
        activity.LeadId = dto.LeadId;
        activity.ContactId = dto.ContactId;
        activity.AccountId = dto.AccountId;
        activity.OpportunityId = dto.OpportunityId;

        await _unitOfWork.Activities.UpdateAsync(activity);
        await _unitOfWork.SaveChangesAsync();

        return OkResponse(MapToDto(activity));
    }

    [HttpPatch("{id:guid}/complete")]
    public async Task<IActionResult> Complete(Guid id)
    {
        var activity = await _unitOfWork.Activities.GetByIdAsync(id);
        if (activity is null)
            return NotFoundResponse("Activity not found.");

        activity.IsCompleted = true;
        activity.CompletedAt = DateTime.UtcNow;

        await _unitOfWork.Activities.UpdateAsync(activity);
        await _unitOfWork.SaveChangesAsync();

        return OkResponse(MapToDto(activity));
    }

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id)
    {
        var activity = await _unitOfWork.Activities.GetByIdAsync(id);
        if (activity is null)
            return NotFoundResponse("Activity not found.");

        await _unitOfWork.Activities.SoftDeleteAsync(id);
        await _unitOfWork.SaveChangesAsync();

        return OkResponse<object?>(null, "Activity deleted.");
    }

    private static ActivityDto MapToDto(Activity activity)
    {
        return new ActivityDto
        {
            Id = activity.Id,
            Type = activity.Type,
            Subject = activity.Subject,
            Description = activity.Description,
            DueDate = activity.DueDate,
            CompletedAt = activity.CompletedAt,
            IsCompleted = activity.IsCompleted,
            DurationMinutes = activity.DurationMinutes,
            AssignedToId = activity.AssignedToId,
            AssignedToName = activity.AssignedTo?.DisplayName,
            RelatedEntityType = activity.RelatedEntityType,
            LeadId = activity.LeadId,
            ContactId = activity.ContactId,
            AccountId = activity.AccountId,
            OpportunityId = activity.OpportunityId,
            CreatedAt = activity.CreatedAt
        };
    }
}
