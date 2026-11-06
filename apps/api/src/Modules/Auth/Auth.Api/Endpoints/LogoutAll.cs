using Microsoft.AspNetCore.Http;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Auth.Application.Commands.LogoutAll;

namespace PersonalHub.Modules.Auth.Api.Endpoints;

internal sealed class LogoutAllEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapPost("/logout-all", HandleAsync)
            .RequireRateLimiting(AuthEndpoints.TokenRateLimit)
            .WithName("Auth_LogoutAll");
    }

    private static async Task<IResult> HandleAsync(
        ICurrentUser currentUser,
        ICommandHandler<LogoutAllCommand> handler,
        CancellationToken cancellationToken)
    {
        await handler.HandleAsync(
            new LogoutAllCommand(currentUser.RequireUserId()),
            cancellationToken);

        return TypedResults.NoContent();
    }
}
