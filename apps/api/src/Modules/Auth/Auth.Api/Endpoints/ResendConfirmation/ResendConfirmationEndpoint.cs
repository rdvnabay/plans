using Microsoft.AspNetCore.Http;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Auth.Application.Commands.ResendConfirmation;

namespace PersonalHub.Modules.Auth.Api.Endpoints.ResendConfirmation;

internal static class ResendConfirmationEndpoint
{
    internal static async Task<IResult> HandleAsync(
        ICurrentUser currentUser,
        ResendConfirmationCommandHandler handler,
        CancellationToken cancellationToken)
    {
        await handler.HandleAsync(
            new ResendConfirmationCommand(AuthEndpointHelpers.CurrentUserId(currentUser)),
            cancellationToken);
        return Results.NoContent();
    }
}
