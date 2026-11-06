using PersonalHub.Modules.DailyTimeline.Application.Commands.SaveDailyTimelineDay;
using PersonalHub.Modules.DailyTimeline.Application.Contracts;
using PersonalHub.Modules.DailyTimeline.Contracts;

namespace PersonalHub.Modules.DailyTimeline.Api.Endpoints;

internal sealed class SaveDailyTimelineDayEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapPut("/{date}", HandleAsync);
    }

    private static async Task<IResult> HandleAsync(
        DateOnly date,
        SaveDailyTimelineDayRequest request,
        ICommandHandler<SaveDailyTimelineDayCommand, DailyTimelineDayDto> handler,
        ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var day = await handler.HandleAsync(
            new SaveDailyTimelineDayCommand(
                currentUser.Id,
                date,
                request.WakeTime,
                request.SleepTime,
                request.Activities,
                request.HandledRecurringPlanIds,
                request.ExpectedVersion,
                request.Rituals),
            cancellationToken);

        return TypedResults.Ok(new { data = day });
    }
}
