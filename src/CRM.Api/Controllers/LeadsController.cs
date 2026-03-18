using CRM.Core.Entities;
using CRM.Core.Enums;
using CRM.Core.Interfaces;
using CRM.Shared.DTOs;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace CRM.Api.Controllers;

public class LeadsController : BaseApiController
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly ICurrentUserService _currentUser;

    public LeadsController(IUnitOfWork unitOfWork, ICurrentUserService currentUser)
    {
        _unitOfWork = unitOfWork;
        _currentUser = currentUser;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll(
        [FromQuery] string? search = null,
        [FromQuery] LeadStatus? status = null,
        [FromQuery] Guid? assignedTo = null,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20)
    {
        var query = _unitOfWork.Leads.Query()
            .Include(l => l.AssignedTo)
            .AsQueryable();

        if (!string.IsNullOrWhiteSpace(search))
        {
            var term = search.Trim().ToLower();
            query = query.Where(l =>
                l.FirstName.ToLower().Contains(term) ||
                l.LastName.ToLower().Contains(term) ||
                (l.Email != null && l.Email.ToLower().Contains(term)) ||
                (l.Company != null && l.Company.ToLower().Contains(term)));
        }

        if (status.HasValue)
            query = query.Where(l => l.Status == status.Value);

        if (assignedTo.HasValue)
            query = query.Where(l => l.AssignedToId == assignedTo.Value);

        var totalCount = await query.CountAsync();

        var items = await query
            .OrderByDescending(l => l.CreatedAt)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync();

        var dtos = items.Select(MapToDto).ToList();
        var result = new PaginatedResult<LeadDto>(dtos, totalCount, page, pageSize);

        return OkResponse(result);
    }

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetById(Guid id)
    {
        var lead = await _unitOfWork.Leads.Query()
            .Include(l => l.AssignedTo)
            .FirstOrDefaultAsync(l => l.Id == id);

        if (lead is null)
            return NotFoundResponse("Lead not found.");

        return OkResponse(MapToDto(lead));
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateLeadDto dto)
    {
        var lead = new Lead
        {
            Id = Guid.NewGuid(),
            FirstName = dto.FirstName,
            LastName = dto.LastName,
            Email = dto.Email,
            Phone = dto.Phone,
            Company = dto.Company,
            Title = dto.Title,
            Source = dto.Source,
            Status = LeadStatus.New,
            AssignedToId = dto.AssignedToId,
            Notes = dto.Notes,
            Address = dto.Address,
            City = dto.City,
            State = dto.State,
            ZipCode = dto.ZipCode
        };

        await _unitOfWork.Leads.AddAsync(lead);
        await _unitOfWork.SaveChangesAsync();

        return CreatedResponse(nameof(GetById), new { id = lead.Id }, MapToDto(lead));
    }

    [HttpPut("{id:guid}")]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateLeadDto dto)
    {
        var lead = await _unitOfWork.Leads.GetByIdAsync(id);
        if (lead is null)
            return NotFoundResponse("Lead not found.");

        if (dto.FirstName is not null) lead.FirstName = dto.FirstName;
        if (dto.LastName is not null) lead.LastName = dto.LastName;
        if (dto.Email is not null) lead.Email = dto.Email;
        if (dto.Phone is not null) lead.Phone = dto.Phone;
        if (dto.Company is not null) lead.Company = dto.Company;
        if (dto.Title is not null) lead.Title = dto.Title;
        if (dto.Source.HasValue) lead.Source = dto.Source.Value;
        if (dto.Status.HasValue) lead.Status = dto.Status.Value;
        if (dto.Score.HasValue) lead.Score = dto.Score.Value;
        if (dto.AssignedToId.HasValue) lead.AssignedToId = dto.AssignedToId;
        if (dto.Notes is not null) lead.Notes = dto.Notes;
        if (dto.Address is not null) lead.Address = dto.Address;
        if (dto.City is not null) lead.City = dto.City;
        if (dto.State is not null) lead.State = dto.State;
        if (dto.ZipCode is not null) lead.ZipCode = dto.ZipCode;

        await _unitOfWork.Leads.UpdateAsync(lead);
        await _unitOfWork.SaveChangesAsync();

        return OkResponse(MapToDto(lead));
    }

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id)
    {
        var lead = await _unitOfWork.Leads.GetByIdAsync(id);
        if (lead is null)
            return NotFoundResponse("Lead not found.");

        await _unitOfWork.Leads.SoftDeleteAsync(id);
        await _unitOfWork.SaveChangesAsync();

        return OkResponse<object?>(null, "Lead deleted.");
    }

    private static LeadDto MapToDto(Lead lead)
    {
        return new LeadDto
        {
            Id = lead.Id,
            FirstName = lead.FirstName,
            LastName = lead.LastName,
            Email = lead.Email,
            Phone = lead.Phone,
            Company = lead.Company,
            Title = lead.Title,
            Source = lead.Source,
            Status = lead.Status,
            Score = lead.Score,
            AssignedToId = lead.AssignedToId,
            AssignedToName = lead.AssignedTo?.DisplayName,
            ConvertedContactId = lead.ConvertedContactId,
            ConvertedAccountId = lead.ConvertedAccountId,
            ConvertedOpportunityId = lead.ConvertedOpportunityId,
            ConvertedAt = lead.ConvertedAt,
            Notes = lead.Notes,
            Address = lead.Address,
            City = lead.City,
            State = lead.State,
            ZipCode = lead.ZipCode,
            CreatedAt = lead.CreatedAt,
            UpdatedAt = lead.UpdatedAt
        };
    }
}
