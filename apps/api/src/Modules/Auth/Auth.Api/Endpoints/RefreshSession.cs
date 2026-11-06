using Microsoft.AspNetCore.Http;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Auth.Api.Contracts;
using PersonalHub.Modules.Auth.Application.Commands.RefreshSession;
using PersonalHub.Modules.Auth.Application.Contracts;

namespace PersonalHub.Modules.Auth.Api.Endpoints;

internal sealed class RefreshSessionEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapPost("/refresh", HandleAsync)
            .AllowAnonymous()
            .RequireRateLimiting(AuthEndpoints.TokenRateLimit)
            .WithName("Auth_Refresh");
    }

    private static async Task<IResult> HandleAsync(
        RefreshRequest request,
        ICommandHandler<RefreshSessionCommand, TokenResponse> handler,
        CancellationToken cancellationToken) =>
        TypedResults.Ok(await handler.HandleAsync(
            new RefreshSessionCommand(request.RefreshToken),
            cancellationToken));
}
