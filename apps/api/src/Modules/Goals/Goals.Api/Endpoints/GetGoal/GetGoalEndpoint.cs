using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Goals.Application.Queries.GetGoal;

namespace PersonalHub.Modules.Goals.Api.Endpoints.GetGoal;

internal static class GetGoalEndpoint
{
    internal static async Task<IResult> HandleAsync(
        Guid id,
        [FromServices] GetGoalQueryHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var result = await handler.HandleAsync(
            new GetGoalQuery(currentUser.Id, id),
            cancellationToken);

        return Results.Ok(new { data = result });
    }
}
