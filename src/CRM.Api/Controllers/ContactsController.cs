using CRM.Core.Entities;
using CRM.Core.Interfaces;
using CRM.Shared.DTOs;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace CRM.Api.Controllers;

public class ContactsController : BaseApiController
{
    private readonly IUnitOfWork _unitOfWork;

    public ContactsController(IUnitOfWork unitOfWork)
    {
        _unitOfWork = unitOfWork;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll(
        [FromQuery] string? search = null,
        [FromQuery] Guid? accountId = null,
        [FromQuery] Guid? assignedTo = null,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20)
    {
        var query = _unitOfWork.Contacts.Query()
            .Include(c => c.Account)
            .Include(c => c.AssignedTo)
            .AsQueryable();

        if (!string.IsNullOrWhiteSpace(search))
        {
            var term = search.Trim().ToLower();
            query = query.Where(c =>
                c.FirstName.ToLower().Contains(term) ||
                c.LastName.ToLower().Contains(term) ||
                (c.Email != null && c.Email.ToLower().Contains(term)));
        }

        if (accountId.HasValue)
            query = query.Where(c => c.AccountId == accountId.Value);

        if (assignedTo.HasValue)
            query = query.Where(c => c.AssignedToId == assignedTo.Value);

        var totalCount = await query.CountAsync();

        var items = await query
            .OrderByDescending(c => c.CreatedAt)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync();

        var dtos = items.Select(MapToDto).ToList();
        var result = new PaginatedResult<ContactDto>(dtos, totalCount, page, pageSize);

        return OkResponse(result);
    }

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetById(Guid id)
    {
        var contact = await _unitOfWork.Contacts.Query()
            .Include(c => c.Account)
            .Include(c => c.AssignedTo)
            .FirstOrDefaultAsync(c => c.Id == id);

        if (contact is null)
            return NotFoundResponse("Contact not found.");

        return OkResponse(MapToDto(contact));
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateContactDto dto)
    {
        var contact = new Contact
        {
            Id = Guid.NewGuid(),
            FirstName = dto.FirstName,
            LastName = dto.LastName,
            Email = dto.Email,
            Phone = dto.Phone,
            MobilePhone = dto.MobilePhone,
            Title = dto.Title,
            Department = dto.Department,
            AccountId = dto.AccountId,
            AssignedToId = dto.AssignedToId,
            Address = dto.Address,
            City = dto.City,
            State = dto.State,
            ZipCode = dto.ZipCode,
            Notes = dto.Notes
        };

        await _unitOfWork.Contacts.AddAsync(contact);
        await _unitOfWork.SaveChangesAsync();

        return CreatedResponse(nameof(GetById), new { id = contact.Id }, MapToDto(contact));
    }

    [HttpPut("{id:guid}")]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateContactDto dto)
    {
        var contact = await _unitOfWork.Contacts.GetByIdAsync(id);
        if (contact is null)
            return NotFoundResponse("Contact not found.");

        if (dto.FirstName is not null) contact.FirstName = dto.FirstName;
        if (dto.LastName is not null) contact.LastName = dto.LastName;
        if (dto.Email is not null) contact.Email = dto.Email;
        if (dto.Phone is not null) contact.Phone = dto.Phone;
        if (dto.MobilePhone is not null) contact.MobilePhone = dto.MobilePhone;
        if (dto.Title is not null) contact.Title = dto.Title;
        if (dto.Department is not null) contact.Department = dto.Department;
        if (dto.AccountId.HasValue) contact.AccountId = dto.AccountId;
        if (dto.AssignedToId.HasValue) contact.AssignedToId = dto.AssignedToId;
        if (dto.Address is not null) contact.Address = dto.Address;
        if (dto.City is not null) contact.City = dto.City;
        if (dto.State is not null) contact.State = dto.State;
        if (dto.ZipCode is not null) contact.ZipCode = dto.ZipCode;
        if (dto.Notes is not null) contact.Notes = dto.Notes;

        await _unitOfWork.Contacts.UpdateAsync(contact);
        await _unitOfWork.SaveChangesAsync();

        return OkResponse(MapToDto(contact));
    }

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id)
    {
        var contact = await _unitOfWork.Contacts.GetByIdAsync(id);
        if (contact is null)
            return NotFoundResponse("Contact not found.");

        await _unitOfWork.Contacts.SoftDeleteAsync(id);
        await _unitOfWork.SaveChangesAsync();

        return OkResponse<object?>(null, "Contact deleted.");
    }

    private static ContactDto MapToDto(Contact contact)
    {
        return new ContactDto
        {
            Id = contact.Id,
            FirstName = contact.FirstName,
            LastName = contact.LastName,
            Email = contact.Email,
            Phone = contact.Phone,
            MobilePhone = contact.MobilePhone,
            Title = contact.Title,
            Department = contact.Department,
            AccountId = contact.AccountId,
            AccountName = contact.Account?.Name,
            AssignedToId = contact.AssignedToId,
            AssignedToName = contact.AssignedTo?.DisplayName,
            Address = contact.Address,
            City = contact.City,
            State = contact.State,
            ZipCode = contact.ZipCode,
            Notes = contact.Notes,
            LastContactedAt = contact.LastContactedAt,
            CreatedAt = contact.CreatedAt,
            UpdatedAt = contact.UpdatedAt
        };
    }
}
