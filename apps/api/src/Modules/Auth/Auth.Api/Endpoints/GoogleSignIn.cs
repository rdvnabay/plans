using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.Options;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Auth.Api.Contracts;
using PersonalHub.Modules.Auth.Application.Commands.GoogleSignIn;
using PersonalHub.Modules.Auth.Application.Contracts;
using PersonalHub.Modules.Auth.Application.Options;

namespace PersonalHub.Modules.Auth.Api.Endpoints;

internal sealed class GoogleSignInEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapPost("/google", HandleAsync)
            .AllowAnonymous()
            .RequireRateLimiting(AuthEndpoints.CredentialsRateLimit)
            .WithName("Auth_Google");
    }

    private static async Task<IResult> HandleAsync(
        GoogleSignInRequest request,
        ICommandHandler<GoogleSignInCommand, TokenResponse> handler,
        IOptions<AuthOptions> options,
        CancellationToken cancellationToken) =>
        TypedResults.Ok(await handler.HandleAsync(
            new GoogleSignInCommand(request.IdToken, options.Value.Google.Enabled),
            cancellationToken));
}
