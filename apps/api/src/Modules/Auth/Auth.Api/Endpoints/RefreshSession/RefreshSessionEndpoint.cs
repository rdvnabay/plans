using Microsoft.AspNetCore.Http;
using PersonalHub.Modules.Auth.Api.Contracts;
using PersonalHub.Modules.Auth.Application.Commands.RefreshSession;

namespace PersonalHub.Modules.Auth.Api.Endpoints.RefreshSession;

internal static class RefreshSessionEndpoint
{
    internal static async Task<IResult> HandleAsync(
        RefreshRequest request,
        RefreshSessionCommandHandler handler,
        CancellationToken cancellationToken) =>
        Results.Ok(await handler.HandleAsync(
            new RefreshSessionCommand(request.RefreshToken),
            cancellationToken));
}
