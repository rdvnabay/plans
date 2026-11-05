using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Options;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Auth.Application.Options;

namespace PersonalHub.Modules.Auth.Api.Endpoints;

internal sealed class GetAuthOptionsEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapGet("/options", HandleAsync)
            .AllowAnonymous()
            .WithName("Auth_GetOptions");
    }

    private static IResult HandleAsync(IHostEnvironment environment, IOptions<AuthOptions> options) =>
        TypedResults.Ok(new
        {
            guestEnabled = environment.IsDevelopment(),
            googleEnabled = options.Value.Google.Enabled,
            passwordEnabled = true,
        });
}
