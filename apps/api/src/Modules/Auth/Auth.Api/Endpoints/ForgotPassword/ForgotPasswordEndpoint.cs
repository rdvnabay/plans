using Microsoft.AspNetCore.Http;
using PersonalHub.Modules.Auth.Api.Contracts;
using PersonalHub.Modules.Auth.Application.Commands.ForgotPassword;

namespace PersonalHub.Modules.Auth.Api.Endpoints.ForgotPassword;

internal static class ForgotPasswordEndpoint
{
    internal static async Task<IResult> HandleAsync(
        EmailRequest request,
        ForgotPasswordCommandHandler handler,
        CancellationToken cancellationToken)
    {
        await handler.HandleAsync(new ForgotPasswordCommand(request.Email), cancellationToken);
        return Results.NoContent();
    }
}
