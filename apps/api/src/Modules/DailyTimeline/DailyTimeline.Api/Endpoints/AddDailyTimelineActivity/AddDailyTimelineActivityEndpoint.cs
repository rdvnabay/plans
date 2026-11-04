using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.DailyTimeline.Application.Commands.SaveDailyTimelineActivity;
using PersonalHub.Modules.DailyTimeline.Application.Contracts;

namespace PersonalHub.Modules.DailyTimeline.Api.Endpoints.AddDailyTimelineActivity;

internal static class AddDailyTimelineActivityEndpoint
{
    internal static async Task<IResult> HandleAsync(
        DateOnly date,
        [FromBody] SaveDailyTimelineActivityRequest request,
        [FromServices] DailyTimelineActivityCommandHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var (activityId, day) = await handler.AddAsync(
            currentUser.Id,
            date,
            request,
            cancellationToken);

        return Results.Created(
            $"/api/v1/daily-timeline/{date:yyyy-MM-dd}",
            new { data = new { activityId, day } });
    }
}