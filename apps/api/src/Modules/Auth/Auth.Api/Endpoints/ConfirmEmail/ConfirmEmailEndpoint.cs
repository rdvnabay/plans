using Microsoft.AspNetCore.Http;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Auth.Api.Contracts;
using PersonalHub.Modules.Auth.Application.Commands.ConfirmEmail;

namespace PersonalHub.Modules.Auth.Api.Endpoints.ConfirmEmail;

internal static class ConfirmEmailEndpoint
{
    internal static async Task<IResult> HandleAsync(
        ConfirmEmailRequest request,
        ICurrentUser currentUser,
        ConfirmEmailCommandHandler handler,
        CancellationToken cancellationToken)
    {
        await handler.HandleAsync(
            new ConfirmEmailCommand(AuthEndpointHelpers.CurrentUserId(currentUser), request.Code),
            cancellationToken);
        return Results.NoContent();
    }
}
