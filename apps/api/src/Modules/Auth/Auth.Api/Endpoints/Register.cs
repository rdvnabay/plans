using Microsoft.AspNetCore.Http;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Auth.Api.Contracts;
using PersonalHub.Modules.Auth.Application.Commands.Register;
using PersonalHub.Modules.Auth.Application.Contracts;

namespace PersonalHub.Modules.Auth.Api.Endpoints;

internal sealed class RegisterEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapPost("/register", HandleAsync)
            .AllowAnonymous()
            .RequireRateLimiting(AuthEndpoints.CredentialsRateLimit)
            .WithName("Auth_Register");
    }

    private static async Task<IResult> HandleAsync(
        CredentialsRequest request,
        ICommandHandler<RegisterCommand, TokenResponse> handler,
        CancellationToken cancellationToken) =>
        TypedResults.Ok(await handler.HandleAsync(
            new RegisterCommand(request.Email, request.Password),
            cancellationToken));
}
