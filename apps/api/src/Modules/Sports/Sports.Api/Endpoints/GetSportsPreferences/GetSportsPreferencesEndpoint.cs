using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Sports.Application.Queries.GetSportsPreferences;

namespace PersonalHub.Modules.Sports.Api.Endpoints.GetSportsPreferences;

internal static class GetSportsPreferencesEndpoint
{
    internal static async Task<IResult> HandleAsync(
        [FromServices] GetSportsPreferencesQueryHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var preferences = await handler.HandleAsync(
            new GetSportsPreferencesQuery(currentUser.Id),
            cancellationToken);

        return preferences is null
            ? Results.Unauthorized()
            : Results.Ok(new { data = preferences });
    }
}