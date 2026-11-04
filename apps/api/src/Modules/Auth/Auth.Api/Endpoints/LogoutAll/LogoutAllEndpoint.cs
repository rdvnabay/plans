using Microsoft.AspNetCore.Http;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Auth.Application.Commands.LogoutAll;

namespace PersonalHub.Modules.Auth.Api.Endpoints.LogoutAll;

internal static class LogoutAllEndpoint
{
    internal static async Task<IResult> HandleAsync(
        ICurrentUser currentUser,
        LogoutAllCommandHandler handler,
        CancellationToken cancellationToken)
    {
        await handler.HandleAsync(
            new LogoutAllCommand(AuthEndpointHelpers.CurrentUserId(currentUser)),
            cancellationToken);
        return Results.NoContent();
    }
}
