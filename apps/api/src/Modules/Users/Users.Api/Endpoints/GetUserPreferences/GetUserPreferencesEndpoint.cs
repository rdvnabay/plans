using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using PersonalHub.BuildingBlocks.Application;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Users.Application.Contracts;
using PersonalHub.Modules.Users.Application.Queries.GetTimeZone;

namespace PersonalHub.Modules.Users.Api.Endpoints.GetUserPreferences;

internal static class GetUserPreferencesEndpoint
{
    internal static async Task<IResult> HandleAsync(
        [FromServices] IQueryHandler<GetUserTimeZoneQuery, UserPreferencesResponse> handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var result = await handler.HandleAsync(
            new GetUserTimeZoneQuery(currentUser.Id),
            cancellationToken);

        return Results.Ok(new { data = result });
    }
}
