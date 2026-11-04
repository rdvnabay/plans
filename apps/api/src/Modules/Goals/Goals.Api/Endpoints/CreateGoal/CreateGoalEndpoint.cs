using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Goals.Application.Commands.CreateGoal;
using PersonalHub.Modules.Goals.Application.Contracts;

namespace PersonalHub.Modules.Goals.Api.Endpoints.CreateGoal;

internal static class CreateGoalEndpoint
{
    internal static async Task<IResult> HandleAsync(
        [FromBody] CreateGoalRequest request,
        [FromServices] CreateGoalCommandHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var result = await handler.HandleAsync(
            new CreateGoalCommand(currentUser.Id, request),
            cancellationToken);

        return Results.CreatedAtRoute(
            GoalsEndpoints.GetGoalRouteName,
            new { id = result.Id },
            new { data = result });
    }
}
