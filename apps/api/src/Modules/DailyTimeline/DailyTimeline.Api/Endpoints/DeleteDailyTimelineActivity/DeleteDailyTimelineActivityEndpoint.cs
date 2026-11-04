using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.DailyTimeline.Application.Commands.SaveDailyTimelineActivity;

namespace PersonalHub.Modules.DailyTimeline.Api.Endpoints.DeleteDailyTimelineActivity;

internal static class DeleteDailyTimelineActivityEndpoint
{
    internal static async Task<IResult> HandleAsync(
        DateOnly date,
        Guid activityId,
        [FromServices] DailyTimelineActivityCommandHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        await handler.DeleteAsync(
            currentUser.Id,
            date,
            activityId,
            cancellationToken);

        return Results.NoContent();
    }
}