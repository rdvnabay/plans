using Microsoft.AspNetCore.Http;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Auth.Application.Commands.ConfirmEmail;

namespace PersonalHub.Modules.Auth.Api.Endpoints;

internal sealed record ConfirmEmailRequest(string? Code);

internal sealed class ConfirmEmailEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapPost("/confirm-email", HandleAsync)
            .RequireRateLimiting(AuthEndpoints.CredentialsRateLimit)
            .WithName("Auth_ConfirmEmail");
    }

    private static async Task<IResult> HandleAsync(
        ConfirmEmailRequest request,
        ICurrentUser currentUser,
        ICommandHandler<ConfirmEmailCommand> handler,
        CancellationToken cancellationToken)
    {
        await handler.HandleAsync(
            new ConfirmEmailCommand(currentUser.RequireUserId(), request.Code),
            cancellationToken);

        return TypedResults.NoContent();
    }
}
