using Microsoft.AspNetCore.Http;
using PersonalHub.Modules.Auth.Api.Contracts;
using PersonalHub.Modules.Auth.Application.Commands.Logout;

namespace PersonalHub.Modules.Auth.Api.Endpoints.Logout;

internal static class LogoutEndpoint
{
    internal static async Task<IResult> HandleAsync(
        RefreshRequest request,
        LogoutCommandHandler handler,
        CancellationToken cancellationToken)
    {
        await handler.HandleAsync(new LogoutCommand(request.RefreshToken), cancellationToken);
        return Results.NoContent();
    }
}
