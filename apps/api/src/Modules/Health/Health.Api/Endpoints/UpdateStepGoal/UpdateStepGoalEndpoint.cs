using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Health.Application.Commands.UpdateStepGoal;

namespace PersonalHub.Modules.Health.Api.Endpoints.UpdateStepGoal;

internal static class UpdateStepGoalEndpoint
{
    internal static async Task<IResult> HandleAsync(
        [FromBody] int stepGoal,
        [FromServices] UpdateStepGoalCommandHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var saved = await handler.HandleAsync(
            new UpdateStepGoalCommand(currentUser.Id, stepGoal),
            cancellationToken);

        return Results.Ok(new { data = new { stepGoal = saved } });
    }
}
