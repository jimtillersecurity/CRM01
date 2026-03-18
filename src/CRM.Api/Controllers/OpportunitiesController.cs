using CRM.Core.Entities;
using CRM.Core.Interfaces;
using CRM.Shared.DTOs;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace CRM.Api.Controllers;

public class OpportunitiesController : BaseApiController
{
    private readonly IUnitOfWork _unitOfWork;

    public OpportunitiesController(IUnitOfWork unitOfWork)
    {
        _unitOfWork = unitOfWork;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll(
        [FromQuery] string? search = null,
        [FromQuery] Guid? stageId = null,
        [FromQuery] Guid? accountId = null,
        [FromQuery] Guid? assignedTo = null,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20)
    {
        var query = _unitOfWork.Opportunities.Query()
            .Include(o => o.Account)
            .Include(o => o.AssignedTo)
            .Include(o => o.Stage)
            .AsQueryable();

        if (!string.IsNullOrWhiteSpace(search))
        {
            var term = search.Trim().ToLower();
            query = query.Where(o =>
                o.Name.ToLower().Contains(term) ||
                (o.Description != null && o.Description.ToLower().Contains(term)));
        }

        if (stageId.HasValue)
            query = query.Where(o => o.StageId == stageId.Value);

        if (accountId.HasValue)
            query = query.Where(o => o.AccountId == accountId.Value);

        if (assignedTo.HasValue)
            query = query.Where(o => o.AssignedToId == assignedTo.Value);

        var totalCount = await query.CountAsync();

        var items = await query
            .OrderByDescending(o => o.CreatedAt)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync();

        var dtos = items.Select(MapToDto).ToList();
        var result = new PaginatedResult<OpportunityDto>(dtos, totalCount, page, pageSize);

        return OkResponse(result);
    }

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetById(Guid id)
    {
        var opportunity = await _unitOfWork.Opportunities.Query()
            .Include(o => o.Account)
            .Include(o => o.AssignedTo)
            .Include(o => o.Stage)
            .Include(o => o.OpportunityContacts)
                .ThenInclude(oc => oc.Contact)
            .FirstOrDefaultAsync(o => o.Id == id);

        if (opportunity is null)
            return NotFoundResponse("Opportunity not found.");

        return OkResponse(MapToDto(opportunity));
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateOpportunityDto dto)
    {
        var opportunity = new Opportunity
        {
            Id = Guid.NewGuid(),
            Name = dto.Name,
            Amount = dto.Amount,
            Probability = dto.Probability,
            CloseDate = dto.CloseDate,
            AccountId = dto.AccountId,
            AssignedToId = dto.AssignedToId,
            StageId = dto.StageId,
            Description = dto.Description,
            NextStep = dto.NextStep
        };

        await _unitOfWork.Opportunities.AddAsync(opportunity);
        await _unitOfWork.SaveChangesAsync();

        return CreatedResponse(nameof(GetById), new { id = opportunity.Id }, MapToDto(opportunity));
    }

    [HttpPut("{id:guid}")]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateOpportunityDto dto)
    {
        var opportunity = await _unitOfWork.Opportunities.GetByIdAsync(id);
        if (opportunity is null)
            return NotFoundResponse("Opportunity not found.");

        if (dto.Name is not null) opportunity.Name = dto.Name;
        if (dto.Amount.HasValue) opportunity.Amount = dto.Amount.Value;
        if (dto.Probability.HasValue) opportunity.Probability = dto.Probability.Value;
        if (dto.CloseDate.HasValue) opportunity.CloseDate = dto.CloseDate;
        if (dto.AccountId.HasValue) opportunity.AccountId = dto.AccountId;
        if (dto.AssignedToId.HasValue) opportunity.AssignedToId = dto.AssignedToId;
        if (dto.StageId.HasValue) opportunity.StageId = dto.StageId;
        if (dto.Description is not null) opportunity.Description = dto.Description;
        if (dto.NextStep is not null) opportunity.NextStep = dto.NextStep;
        if (dto.LossReason is not null) opportunity.LossReason = dto.LossReason;

        await _unitOfWork.Opportunities.UpdateAsync(opportunity);
        await _unitOfWork.SaveChangesAsync();

        return OkResponse(MapToDto(opportunity));
    }

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id)
    {
        var opportunity = await _unitOfWork.Opportunities.GetByIdAsync(id);
        if (opportunity is null)
            return NotFoundResponse("Opportunity not found.");

        await _unitOfWork.Opportunities.SoftDeleteAsync(id);
        await _unitOfWork.SaveChangesAsync();

        return OkResponse<object?>(null, "Opportunity deleted.");
    }

    private static OpportunityDto MapToDto(Opportunity opportunity)
    {
        var dto = new OpportunityDto
        {
            Id = opportunity.Id,
            Name = opportunity.Name,
            Amount = opportunity.Amount,
            Probability = opportunity.Probability,
            CloseDate = opportunity.CloseDate,
            AccountId = opportunity.AccountId,
            AccountName = opportunity.Account?.Name,
            AssignedToId = opportunity.AssignedToId,
            AssignedToName = opportunity.AssignedTo?.DisplayName,
            StageId = opportunity.StageId,
            StageName = opportunity.Stage?.Name,
            Description = opportunity.Description,
            NextStep = opportunity.NextStep,
            LossReason = opportunity.LossReason,
            WonAt = opportunity.WonAt,
            LostAt = opportunity.LostAt,
            CreatedAt = opportunity.CreatedAt,
            UpdatedAt = opportunity.UpdatedAt
        };

        if (opportunity.OpportunityContacts?.Any() == true)
        {
            dto.Contacts = opportunity.OpportunityContacts
                .Where(oc => oc.Contact != null)
                .Select(oc => new ContactDto
                {
                    Id = oc.Contact!.Id,
                    FirstName = oc.Contact.FirstName,
                    LastName = oc.Contact.LastName,
                    Email = oc.Contact.Email,
                    Phone = oc.Contact.Phone,
                    Title = oc.Contact.Title
                })
                .ToList();
        }

        return dto;
    }
}
