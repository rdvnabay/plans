using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.DailyTimeline.Application.Commands.SaveDailyTimelineActivity;
using PersonalHub.Modules.DailyTimeline.Application.Contracts;

namespace PersonalHub.Modules.DailyTimeline.Api.Endpoints.UpdateDailyTimelineActivity;

internal static class UpdateDailyTimelineActivityEndpoint
{
    internal static async Task<IResult> HandleAsync(
        DateOnly date,
        Guid activityId,
        [FromBody] SaveDailyTimelineActivityRequest request,
        [FromServices] DailyTimelineActivityCommandHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var day = await handler.UpdateAsync(
            currentUser.Id,
            date,
            activityId,
            request,
            cancellationToken);

        return Results.Ok(new { data = day });
    }
}