using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.RecurringPlans.Application.Queries.GetRecurringPlan;

namespace PersonalHub.Modules.RecurringPlans.Api.Endpoints.GetRecurringPlan;

internal static class GetRecurringPlanEndpoint
{
    internal static async Task<IResult> HandleAsync(
        Guid id,
        [FromServices] GetRecurringPlanQueryHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var plan = await handler.HandleAsync(
            new GetRecurringPlanQuery(currentUser.Id, id),
            cancellationToken);

        return Results.Ok(new { data = plan });
    }
}
