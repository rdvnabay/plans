using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.DailyTimeline.Application.Commands.SaveDailyTimelineDay;
using PersonalHub.Modules.DailyTimeline.Application.Contracts;

namespace PersonalHub.Modules.DailyTimeline.Api.Endpoints.SaveDailyTimelineDay;

internal static class SaveDailyTimelineDayEndpoint
{
    internal static async Task<IResult> HandleAsync(
        DateOnly date,
        [FromBody] SaveDailyTimelineDayRequest request,
        [FromServices] SaveDailyTimelineDayCommandHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var day = await handler.HandleAsync(currentUser.Id, date, request, cancellationToken);

        return Results.Ok(new { data = day });
    }
}