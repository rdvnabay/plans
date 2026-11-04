using Microsoft.AspNetCore.Http;
using PersonalHub.Modules.Auth.Api.Contracts;
using PersonalHub.Modules.Auth.Application.Commands.ResetPassword;

namespace PersonalHub.Modules.Auth.Api.Endpoints.ResetPassword;

internal static class ResetPasswordEndpoint
{
    internal static async Task<IResult> HandleAsync(
        ResetPasswordRequest request,
        ResetPasswordCommandHandler handler,
        CancellationToken cancellationToken) =>
        Results.Ok(await handler.HandleAsync(
            new ResetPasswordCommand(request.Email, request.Code, request.NewPassword),
            cancellationToken));
}
