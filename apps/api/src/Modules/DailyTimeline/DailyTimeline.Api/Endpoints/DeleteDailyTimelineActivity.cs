using PersonalHub.Modules.DailyTimeline.Application.Commands.DeleteDailyTimelineActivity;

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
        ICommandHandler<DeleteDailyTimelineActivityCommand> handler,
        ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        await handler.HandleAsync(
            new DeleteDailyTimelineActivityCommand(currentUser.Id, date, activityId),
            cancellationToken);

        return TypedResults.NoContent();
    }
}
