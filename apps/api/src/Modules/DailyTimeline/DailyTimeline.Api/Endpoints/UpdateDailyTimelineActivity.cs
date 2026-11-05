using PersonalHub.Modules.DailyTimeline.Application.Commands.SaveDailyTimelineActivity;
using PersonalHub.Modules.DailyTimeline.Application.Contracts;

namespace PersonalHub.Modules.DailyTimeline.Api.Endpoints;

internal sealed class UpdateDailyTimelineActivityEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapPut("/{date}/activities/{activityId:guid}", HandleAsync);
    }

    private static async Task<IResult> HandleAsync(
        DateOnly date,
        Guid activityId,
        SaveDailyTimelineActivityRequest request,
        DailyTimelineActivityCommandHandler handler,
        ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var day = await handler.UpdateAsync(
            currentUser.Id,
            date,
            activityId,
            request,
            cancellationToken);

        return TypedResults.Ok(new { data = day });
    }
}
