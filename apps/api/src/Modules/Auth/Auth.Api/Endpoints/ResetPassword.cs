using Microsoft.AspNetCore.Http;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Auth.Api.Contracts;
using PersonalHub.Modules.Auth.Application.Commands.ResetPassword;

namespace PersonalHub.Modules.Auth.Api.Endpoints;

internal sealed class ResetPasswordEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapPost("/reset-password", HandleAsync)
            .AllowAnonymous()
            .RequireRateLimiting(AuthEndpoints.CredentialsRateLimit)
            .WithName("Auth_ResetPassword");
    }

    private static async Task<IResult> HandleAsync(
        ResetPasswordRequest request,
        ResetPasswordCommandHandler handler,
        CancellationToken cancellationToken) =>
        TypedResults.Ok(await handler.HandleAsync(
            new ResetPasswordCommand(request.Email, request.Code, request.NewPassword),
            cancellationToken));
}
