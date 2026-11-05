using Microsoft.AspNetCore.Http;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Auth.Api.Contracts;
using PersonalHub.Modules.Auth.Application.Commands.Login;

namespace PersonalHub.Modules.Auth.Api.Endpoints;

internal sealed class LoginEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapPost("/login", HandleAsync)
            .AllowAnonymous()
            .RequireRateLimiting(AuthEndpoints.CredentialsRateLimit)
            .WithName("Auth_Login");
    }

    private static async Task<IResult> HandleAsync(
        CredentialsRequest request,
        LoginCommandHandler handler,
        CancellationToken cancellationToken) =>
        TypedResults.Ok(await handler.HandleAsync(
            new LoginCommand(request.Email, request.Password),
            cancellationToken));
}
