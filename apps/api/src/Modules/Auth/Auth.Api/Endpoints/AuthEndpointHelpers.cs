using PersonalHub.BuildingBlocks.Web;

namespace PersonalHub.Modules.Auth.Api.Endpoints;

internal static class AuthEndpointHelpers
{
    /// <summary>The access token carries the account id in <c>sub</c>; anything else is treated as no identity.</summary>
    internal static Guid? CurrentUserId(ICurrentUser currentUser) =>
        Guid.TryParse(currentUser.Id, out var userId) ? userId : null;
}
