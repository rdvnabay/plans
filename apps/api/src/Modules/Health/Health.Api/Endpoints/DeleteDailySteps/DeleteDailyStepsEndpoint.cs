using Microsoft.AspNetCore.Http;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Health.Application.Commands.DeleteDailySteps;

namespace PersonalHub.Modules.Health.Api.Endpoints.DeleteDailySteps;

internal static class DeleteDailyStepsEndpoint
{
    internal static async Task<IResult> HandleAsync(
        Guid id,
        [Microsoft.AspNetCore.Mvc.FromServices] DeleteDailyStepsCommandHandler handler,
        [Microsoft.AspNetCore.Mvc.FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        await handler.HandleAsync(new DeleteDailyStepsCommand(currentUser.Id, id), cancellationToken);
        return Results.NoContent();
    }
}
