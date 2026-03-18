using CRM.Core.Entities;
using CRM.Core.Interfaces;
using CRM.Shared.DTOs;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace CRM.Api.Controllers;

public class AccountsController : BaseApiController
{
    private readonly IUnitOfWork _unitOfWork;

    public AccountsController(IUnitOfWork unitOfWork)
    {
        _unitOfWork = unitOfWork;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll(
        [FromQuery] string? search = null,
        [FromQuery] Guid? assignedTo = null,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20)
    {
        var query = _unitOfWork.Accounts.Query()
            .Include(a => a.AssignedTo)
            .Include(a => a.ParentAccount)
            .Include(a => a.Contacts)
            .Include(a => a.Opportunities)
            .AsQueryable();

        if (!string.IsNullOrWhiteSpace(search))
        {
            var term = search.Trim().ToLower();
            query = query.Where(a =>
                a.Name.ToLower().Contains(term) ||
                (a.Industry != null && a.Industry.ToLower().Contains(term)) ||
                (a.Website != null && a.Website.ToLower().Contains(term)));
        }

        if (assignedTo.HasValue)
            query = query.Where(a => a.AssignedToId == assignedTo.Value);

        var totalCount = await query.CountAsync();

        var items = await query
            .OrderByDescending(a => a.CreatedAt)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync();

        var dtos = items.Select(MapToDto).ToList();
        var result = new PaginatedResult<AccountDto>(dtos, totalCount, page, pageSize);

        return OkResponse(result);
    }

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetById(Guid id)
    {
        var account = await _unitOfWork.Accounts.Query()
            .Include(a => a.AssignedTo)
            .Include(a => a.ParentAccount)
            .Include(a => a.Contacts)
            .Include(a => a.Opportunities)
            .FirstOrDefaultAsync(a => a.Id == id);

        if (account is null)
            return NotFoundResponse("Account not found.");

        return OkResponse(MapToDto(account));
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateAccountDto dto)
    {
        var account = new Account
        {
            Id = Guid.NewGuid(),
            Name = dto.Name,
            Website = dto.Website,
            Industry = dto.Industry,
            Phone = dto.Phone,
            Tier = dto.Tier,
            AnnualRevenue = dto.AnnualRevenue,
            EmployeeCount = dto.EmployeeCount,
            Address = dto.Address,
            City = dto.City,
            State = dto.State,
            ZipCode = dto.ZipCode,
            Description = dto.Description,
            ParentAccountId = dto.ParentAccountId,
            AssignedToId = dto.AssignedToId
        };

        await _unitOfWork.Accounts.AddAsync(account);
        await _unitOfWork.SaveChangesAsync();

        return CreatedResponse(nameof(GetById), new { id = account.Id }, MapToDto(account));
    }

    [HttpPut("{id:guid}")]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateAccountDto dto)
    {
        var account = await _unitOfWork.Accounts.GetByIdAsync(id);
        if (account is null)
            return NotFoundResponse("Account not found.");

        if (dto.Name is not null) account.Name = dto.Name;
        if (dto.Website is not null) account.Website = dto.Website;
        if (dto.Industry is not null) account.Industry = dto.Industry;
        if (dto.Phone is not null) account.Phone = dto.Phone;
        if (dto.Tier.HasValue) account.Tier = dto.Tier.Value;
        if (dto.AnnualRevenue.HasValue) account.AnnualRevenue = dto.AnnualRevenue;
        if (dto.EmployeeCount.HasValue) account.EmployeeCount = dto.EmployeeCount;
        if (dto.Address is not null) account.Address = dto.Address;
        if (dto.City is not null) account.City = dto.City;
        if (dto.State is not null) account.State = dto.State;
        if (dto.ZipCode is not null) account.ZipCode = dto.ZipCode;
        if (dto.Description is not null) account.Description = dto.Description;
        if (dto.ParentAccountId.HasValue) account.ParentAccountId = dto.ParentAccountId;
        if (dto.AssignedToId.HasValue) account.AssignedToId = dto.AssignedToId;

        await _unitOfWork.Accounts.UpdateAsync(account);
        await _unitOfWork.SaveChangesAsync();

        return OkResponse(MapToDto(account));
    }

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id)
    {
        var account = await _unitOfWork.Accounts.GetByIdAsync(id);
        if (account is null)
            return NotFoundResponse("Account not found.");

        await _unitOfWork.Accounts.SoftDeleteAsync(id);
        await _unitOfWork.SaveChangesAsync();

        return OkResponse<object?>(null, "Account deleted.");
    }

    private static AccountDto MapToDto(Account account)
    {
        return new AccountDto
        {
            Id = account.Id,
            Name = account.Name,
            Website = account.Website,
            Industry = account.Industry,
            Phone = account.Phone,
            Tier = account.Tier,
            AnnualRevenue = account.AnnualRevenue,
            EmployeeCount = account.EmployeeCount,
            Address = account.Address,
            City = account.City,
            State = account.State,
            ZipCode = account.ZipCode,
            Description = account.Description,
            ParentAccountId = account.ParentAccountId,
            ParentAccountName = account.ParentAccount?.Name,
            AssignedToId = account.AssignedToId,
            AssignedToName = account.AssignedTo?.DisplayName,
            ContactCount = account.Contacts?.Count(c => !c.IsDeleted) ?? 0,
            OpportunityCount = account.Opportunities?.Count(o => !o.IsDeleted) ?? 0,
            TotalOpportunityValue = account.Opportunities?
                .Where(o => !o.IsDeleted)
                .Sum(o => o.Amount) ?? 0m,
            CreatedAt = account.CreatedAt,
            UpdatedAt = account.UpdatedAt
        };
    }
}
