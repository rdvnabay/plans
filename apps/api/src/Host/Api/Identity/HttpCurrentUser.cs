using System.Security.Claims;
using Microsoft.IdentityModel.JsonWebTokens;
using PersonalHub.BuildingBlocks.Web;

namespace PersonalHub.Api.Identity;

public sealed class HttpCurrentUser(IHttpContextAccessor httpContextAccessor) : ICurrentUser
{
    public string Id
    {
        get
        {
            var principal = httpContextAccessor.HttpContext?.User;
            var userId = principal?.FindFirstValue(ClaimTypes.NameIdentifier)
                ?? principal?.FindFirstValue(JwtRegisteredClaimNames.Sub);

            return !string.IsNullOrWhiteSpace(userId)
                ? userId
                : throw new MissingUserIdentityException();
        }
    }
}
