using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Budget.Application.Queries.GetEntries;

namespace PersonalHub.Modules.Budget.Api.Endpoints.GetBudgetEntries;

internal static class GetBudgetEntriesEndpoint
{
    internal static async Task<IResult> HandleAsync(
        [AsParameters] GetBudgetEntriesRequest request,
        [FromServices] GetBudgetEntriesQueryHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var query = request.ToQuery(currentUser.Id);
        var entries = await handler.HandleAsync(query, cancellationToken);
        return Results.Ok(new { data = entries });
    }
}
