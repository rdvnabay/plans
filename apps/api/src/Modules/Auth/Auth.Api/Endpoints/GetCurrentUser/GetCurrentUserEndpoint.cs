using Microsoft.AspNetCore.Http;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Auth.Api.Contracts;
using PersonalHub.Modules.Auth.Application.Queries.GetCurrentUser;

namespace PersonalHub.Modules.Auth.Api.Endpoints.GetCurrentUser;

internal static class GetCurrentUserEndpoint
{
    internal static async Task<IResult> HandleAsync(
        ICurrentUser currentUser,
        GetCurrentUserQueryHandler handler,
        CancellationToken cancellationToken)
    {
        var user = await handler.HandleAsync(
            new GetCurrentUserQuery(AuthEndpointHelpers.CurrentUserId(currentUser)),
            cancellationToken);

        return user is null
            ? Results.Unauthorized()
            : Results.Ok(new { data = CurrentUserResponse.From(user) });
    }
}
