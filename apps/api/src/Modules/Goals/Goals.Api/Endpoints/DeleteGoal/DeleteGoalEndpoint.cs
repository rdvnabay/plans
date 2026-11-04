using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Goals.Application.Commands.DeleteGoal;

namespace PersonalHub.Modules.Goals.Api.Endpoints.DeleteGoal;

internal static class DeleteGoalEndpoint
{
    internal static async Task<IResult> HandleAsync(
        Guid id,
        [FromServices] DeleteGoalCommandHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        await handler.HandleAsync(
            new DeleteGoalCommand(currentUser.Id, id),
            cancellationToken);

        return Results.NoContent();
    }
}
