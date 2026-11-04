using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Users.Application.Queries.GetExamPreparation;

namespace PersonalHub.Modules.Users.Api.Endpoints.GetExamPreparationPreferences;

internal static class GetExamPreparationPreferencesEndpoint
{
    internal static async Task<IResult> HandleAsync(
        [FromServices] GetExamPreparationPreferencesQueryHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var result = await handler.HandleAsync(
            new GetExamPreparationPreferencesQuery(currentUser.Id),
            cancellationToken);

        return result is null
            ? Results.Unauthorized()
            : Results.Ok(new { data = result });
    }
}
