using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.DailyTimeline.Application.Queries.GetDailyTimelineDay;

namespace PersonalHub.Modules.DailyTimeline.Api.Endpoints.GetDailyTimelineDay;

internal static class GetDailyTimelineDayEndpoint
{
    internal static async Task<IResult> HandleAsync(
        DateOnly date,
        [FromServices] GetDailyTimelineDayQueryHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var day = await handler.HandleAsync(currentUser.Id, date, cancellationToken);

        return Results.Ok(new { data = day });
    }
}