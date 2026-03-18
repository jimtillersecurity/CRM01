using System.Security.Claims;
using CRM.Core.Enums;
using CRM.Core.Interfaces;
using Microsoft.AspNetCore.Http;

namespace CRM.Infrastructure.Services;

public class CurrentUserService : ICurrentUserService
{
    private readonly IHttpContextAccessor _httpContextAccessor;

    public CurrentUserService(IHttpContextAccessor httpContextAccessor)
    {
        _httpContextAccessor = httpContextAccessor;
    }

    public Guid UserId
    {
        get
        {
            var oid = _httpContextAccessor.HttpContext?.User.FindFirstValue("oid");
            return Guid.TryParse(oid, out var id) ? id : Guid.Empty;
        }
    }

    public UserRole Role
    {
        get
        {
            var role = _httpContextAccessor.HttpContext?.User.FindFirstValue(ClaimTypes.Role);
            return Enum.TryParse<UserRole>(role, ignoreCase: true, out var parsed) ? parsed : UserRole.SalesRep;
        }
    }

    public Guid? TeamId
    {
        get
        {
            var teamId = _httpContextAccessor.HttpContext?.User.FindFirstValue("team_id");
            return Guid.TryParse(teamId, out var id) ? id : null;
        }
    }

    public bool IsAuthenticated =>
        _httpContextAccessor.HttpContext?.User.Identity?.IsAuthenticated ?? false;
}
