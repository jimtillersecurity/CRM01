using CRM.Core.Enums;

namespace CRM.Core.Interfaces;

public interface ICurrentUserService
{
    Guid UserId { get; }
    UserRole Role { get; }
    Guid? TeamId { get; }
    bool IsAuthenticated { get; }
}
