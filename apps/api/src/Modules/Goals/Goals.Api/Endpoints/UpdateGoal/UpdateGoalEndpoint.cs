using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Goals.Application.Commands.UpdateGoal;
using PersonalHub.Modules.Goals.Application.Contracts;

namespace PersonalHub.Modules.Goals.Api.Endpoints.UpdateGoal;

internal static class UpdateGoalEndpoint
{
    internal static async Task<IResult> HandleAsync(
        Guid id,
        [FromBody] UpdateGoalRequest request,
        [FromServices] UpdateGoalCommandHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var result = await handler.HandleAsync(
            new UpdateGoalCommand(currentUser.Id, id, request),
            cancellationToken);

        return Results.Ok(new { data = result });
    }
}
