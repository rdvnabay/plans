using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Sports.Application.Queries.GetSportsSummary;

namespace PersonalHub.Modules.Sports.Api.Endpoints.GetSportsSummary;

internal static class GetSportsSummaryEndpoint
{
    internal static async Task<IResult> HandleAsync(
        [FromServices] GetSportsSummaryQueryHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var summary = await handler.HandleAsync(
            new GetSportsSummaryQuery(currentUser.Id),
            cancellationToken);

        return Results.Ok(new { data = summary });
    }
}