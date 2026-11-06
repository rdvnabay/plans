using Microsoft.AspNetCore.Mvc;
using PersonalHub.Modules.Languages.Application.Queries.GetProfiles;

namespace PersonalHub.Modules.Languages.Api.Endpoints;

internal sealed class GetLanguageProfilesEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapGet("/profiles", HandleAsync)
            .WithName("GetLanguageProfiles");
    }

    private static async Task<IResult> HandleAsync(
        [FromServices] GetLanguageProfilesQueryHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var profiles = await handler.HandleAsync(
            new GetLanguageProfilesQuery(currentUser.Id),
            cancellationToken);

        return Results.Ok(new { data = profiles });
    }
}
