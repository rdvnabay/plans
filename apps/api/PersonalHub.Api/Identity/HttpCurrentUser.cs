using System.Security.Claims;

namespace PersonalHub.Api.Identity;

public sealed class HttpCurrentUser(IHttpContextAccessor httpContextAccessor) : ICurrentUser
{
    public string Id
    {
        get
        {
            var principal = httpContextAccessor.HttpContext?.User;
            var userId = principal?.FindFirstValue(ClaimTypes.NameIdentifier)
                ?? principal?.FindFirstValue("sub");

            return !string.IsNullOrWhiteSpace(userId)
                ? userId
                : throw new UnauthorizedAccessException("Authenticated user identifier is missing.");
        }
    }
}
