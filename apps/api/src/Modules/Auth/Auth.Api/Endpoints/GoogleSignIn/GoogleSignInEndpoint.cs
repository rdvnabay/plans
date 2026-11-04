using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.Options;
using PersonalHub.Modules.Auth.Api.Contracts;
using PersonalHub.Modules.Auth.Application.Commands.GoogleSignIn;
using PersonalHub.Modules.Auth.Application.Options;

namespace PersonalHub.Modules.Auth.Api.Endpoints.GoogleSignIn;

internal static class GoogleSignInEndpoint
{
    internal static async Task<IResult> HandleAsync(
        GoogleSignInRequest request,
        GoogleSignInCommandHandler handler,
        IOptions<AuthOptions> options,
        CancellationToken cancellationToken) =>
        Results.Ok(await handler.HandleAsync(
            new GoogleSignInCommand(request.IdToken, options.Value.Google.Enabled),
            cancellationToken));
}
