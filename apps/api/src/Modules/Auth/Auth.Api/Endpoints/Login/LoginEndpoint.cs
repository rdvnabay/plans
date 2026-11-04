using Microsoft.AspNetCore.Http;
using PersonalHub.Modules.Auth.Api.Contracts;
using PersonalHub.Modules.Auth.Application.Commands.Login;

namespace PersonalHub.Modules.Auth.Api.Endpoints.Login;

internal static class LoginEndpoint
{
    internal static async Task<IResult> HandleAsync(
        CredentialsRequest request,
        LoginCommandHandler handler,
        CancellationToken cancellationToken) =>
        Results.Ok(await handler.HandleAsync(
            new LoginCommand(request.Email, request.Password),
            cancellationToken));
}
