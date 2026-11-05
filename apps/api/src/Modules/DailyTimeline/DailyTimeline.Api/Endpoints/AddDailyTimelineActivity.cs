using PersonalHub.Modules.DailyTimeline.Application.Commands.SaveDailyTimelineActivity;
using PersonalHub.Modules.DailyTimeline.Application.Contracts;

namespace PersonalHub.Modules.DailyTimeline.Api.Endpoints;

internal sealed class AddDailyTimelineActivityEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapPost("/{date}/activities", HandleAsync);
    }

    private static async Task<IResult> HandleAsync(
        DateOnly date,
        SaveDailyTimelineActivityRequest request,
        DailyTimelineActivityCommandHandler handler,
        ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var (activityId, day) = await handler.AddAsync(
            currentUser.Id,
            date,
            request,
            cancellationToken);

        return TypedResults.Created(
            $"/api/v1/daily-timeline/{date:yyyy-MM-dd}",
            new { data = new { activityId, day } });
    }
}
