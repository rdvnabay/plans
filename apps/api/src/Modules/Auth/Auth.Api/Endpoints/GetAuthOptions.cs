using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Http.HttpResults;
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

    private static Ok<Response> HandleAsync(IOptions<AuthOptions> options) =>
        TypedResults.Ok(new Response(options.Value.Google.Enabled, true));

    internal sealed record Response(bool GoogleEnabled, bool PasswordEnabled);
}
