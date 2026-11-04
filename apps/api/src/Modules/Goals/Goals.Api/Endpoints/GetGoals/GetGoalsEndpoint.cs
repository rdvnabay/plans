using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Goals.Application.Queries.GetGoals;

namespace PersonalHub.Modules.Goals.Api.Endpoints.GetGoals;

internal static class GetGoalsEndpoint
{
    internal static async Task<IResult> HandleAsync(
        [FromServices] GetGoalsQueryHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var result = await handler.HandleAsync(
            new GetGoalsQuery(currentUser.Id),
            cancellationToken);

        return Results.Ok(new { data = result });
    }
}
