using Microsoft.AspNetCore.Mvc;
using PersonalHub.Modules.Health.Application.Commands.UpdateStepGoal;

namespace PersonalHub.Modules.Health.Api.Endpoints;

internal sealed class UpdateStepGoalEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapPut("/settings/step-goal", HandleAsync);
    }

    private static async Task<IResult> HandleAsync(
        [FromBody] int stepGoal,
        ICommandHandler<UpdateStepGoalCommand, int> handler,
        ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var saved = await handler.HandleAsync(
            new UpdateStepGoalCommand(currentUser.Id, stepGoal),
            cancellationToken);

        return TypedResults.Ok(new { data = new { stepGoal = saved } });
    }
}
