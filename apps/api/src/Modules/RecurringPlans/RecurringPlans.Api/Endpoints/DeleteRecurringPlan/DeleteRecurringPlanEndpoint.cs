using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.RecurringPlans.Application.Commands.DeleteRecurringPlanFrom;

namespace PersonalHub.Modules.RecurringPlans.Api.Endpoints.DeleteRecurringPlan;

internal static class DeleteRecurringPlanEndpoint
{
    internal static async Task<IResult> HandleAsync(
        Guid id,
        [FromQuery] DateOnly? from,
        [FromServices] DeleteRecurringPlanFromCommandHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        await handler.HandleAsync(
            new DeleteRecurringPlanFromCommand(currentUser.Id, id, from),
            cancellationToken);

        return Results.NoContent();
    }
}
