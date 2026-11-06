using Microsoft.AspNetCore.Http;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Auth.Application.Commands.ResendConfirmation;

namespace PersonalHub.Modules.Auth.Api.Endpoints;

internal sealed class ResendConfirmationEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapPost("/resend-confirmation", HandleAsync)
            .RequireRateLimiting(AuthEndpoints.CredentialsRateLimit)
            .WithName("Auth_ResendConfirmation");
    }

    private static async Task<IResult> HandleAsync(
        ICurrentUser currentUser,
        ICommandHandler<ResendConfirmationCommand> handler,
        CancellationToken cancellationToken)
    {
        await handler.HandleAsync(
            new ResendConfirmationCommand(currentUser.RequireUserId()),
            cancellationToken);

        return TypedResults.NoContent();
    }
}
