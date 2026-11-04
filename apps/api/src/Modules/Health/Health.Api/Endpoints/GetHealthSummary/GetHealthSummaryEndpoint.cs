using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Health.Application.Queries.GetHealthSummary;

namespace PersonalHub.Modules.Health.Api.Endpoints.GetHealthSummary;

internal static class GetHealthSummaryEndpoint
{
    internal static async Task<IResult> HandleAsync(
        [FromQuery] DateOnly? from,
        [FromQuery] DateOnly? to,
        [FromServices] GetHealthSummaryQueryHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var summary = await handler.HandleAsync(
            new GetHealthSummaryQuery(currentUser.Id, from, to),
            cancellationToken);

        return Results.Ok(new { data = summary });
    }
}
