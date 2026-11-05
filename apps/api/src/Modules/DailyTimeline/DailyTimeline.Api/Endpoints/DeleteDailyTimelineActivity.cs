using PersonalHub.Modules.DailyTimeline.Application.Commands.SaveDailyTimelineActivity;

namespace PersonalHub.Modules.DailyTimeline.Api.Endpoints;

internal sealed class DeleteDailyTimelineActivityEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapDelete("/{date}/activities/{activityId:guid}", HandleAsync);
    }

    private static async Task<IResult> HandleAsync(
        DateOnly date,
        Guid activityId,
        DailyTimelineActivityCommandHandler handler,
        ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        await handler.DeleteAsync(
            currentUser.Id,
            date,
            activityId,
            cancellationToken);

        return TypedResults.NoContent();
    }
}
