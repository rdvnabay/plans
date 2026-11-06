using Microsoft.AspNetCore.Http;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Auth.Api.Contracts;
using PersonalHub.Modules.Auth.Application.Commands.Logout;

namespace PersonalHub.Modules.Auth.Api.Endpoints;

internal sealed class LogoutEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapPost("/logout", HandleAsync)
            .AllowAnonymous()
            .RequireRateLimiting(AuthEndpoints.TokenRateLimit)
            .WithName("Auth_Logout");
    }

    private static async Task<IResult> HandleAsync(
        RefreshRequest request,
        ICommandHandler<LogoutCommand> handler,
        CancellationToken cancellationToken)
    {
        await handler.HandleAsync(new LogoutCommand(request.RefreshToken), cancellationToken);
        return TypedResults.NoContent();
    }
}
