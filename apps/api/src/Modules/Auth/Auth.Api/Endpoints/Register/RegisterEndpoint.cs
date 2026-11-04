using Microsoft.AspNetCore.Http;
using PersonalHub.Modules.Auth.Api.Contracts;
using PersonalHub.Modules.Auth.Application.Commands.Register;

namespace PersonalHub.Modules.Auth.Api.Endpoints.Register;

internal static class RegisterEndpoint
{
    internal static async Task<IResult> HandleAsync(
        CredentialsRequest request,
        RegisterCommandHandler handler,
        CancellationToken cancellationToken) =>
        Results.Ok(await handler.HandleAsync(
            new RegisterCommand(request.Email, request.Password),
            cancellationToken));
}
