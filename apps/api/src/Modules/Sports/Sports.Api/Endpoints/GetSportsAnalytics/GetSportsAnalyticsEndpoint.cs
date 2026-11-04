using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Sports.Application.Queries.GetSportsAnalytics;

namespace PersonalHub.Modules.Sports.Api.Endpoints.GetSportsAnalytics;

internal static class GetSportsAnalyticsEndpoint
{
    internal static async Task<IResult> HandleAsync(
        [FromServices] GetSportsAnalyticsQueryHandler handler,
        [FromServices] ICurrentUser currentUser,
        [FromQuery] AnalyticsTimeframe timeframe = AnalyticsTimeframe.Daily,
        CancellationToken cancellationToken = default)
    {
        var analytics = await handler.HandleAsync(
            new GetSportsAnalyticsQuery(currentUser.Id, timeframe),
            cancellationToken);

        return Results.Ok(new { data = analytics });
    }
}