using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Options;
using PersonalHub.Modules.Auth.Application.Options;

namespace PersonalHub.Modules.Auth.Api.Endpoints.GetAuthOptions;

internal static class GetAuthOptionsEndpoint
{
    internal static IResult HandleAsync(IHostEnvironment environment, IOptions<AuthOptions> options) =>
        Results.Ok(new
        {
            guestEnabled = environment.IsDevelopment(),
            googleEnabled = options.Value.Google.Enabled,
            passwordEnabled = true,
        });
}
