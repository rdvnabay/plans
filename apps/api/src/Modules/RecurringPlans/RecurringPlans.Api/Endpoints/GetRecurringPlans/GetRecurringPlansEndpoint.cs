using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.RecurringPlans.Application.Queries.GetRecurringPlans;

namespace PersonalHub.Modules.RecurringPlans.Api.Endpoints.GetRecurringPlans;

internal static class GetRecurringPlansEndpoint
{
    internal static async Task<IResult> HandleAsync(
        [FromServices] GetRecurringPlansQueryHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var plans = await handler.HandleAsync(
            new GetRecurringPlansQuery(currentUser.Id),
            cancellationToken);

        return Results.Ok(new { data = plans });
    }
}
