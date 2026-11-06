using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using PersonalHub.BuildingBlocks.Application;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Users.Application.Contracts;
using PersonalHub.Modules.Users.Application.Queries.GetModulePreferences;

namespace PersonalHub.Modules.Users.Api.Endpoints.GetModulePreferences;

internal static class GetModulePreferencesEndpoint
{
    internal static async Task<IResult> HandleAsync(
        [FromServices] IQueryHandler<GetModulePreferencesQuery, ModulePreferencesResponse> handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var result = await handler.HandleAsync(
            new GetModulePreferencesQuery(currentUser.Id),
            cancellationToken);

        return Results.Ok(new { data = result });
    }
}
