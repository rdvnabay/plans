using PersonalHub.Modules.DailyTimeline.Application.Commands.SaveDailyTimelineDay;
using PersonalHub.Modules.DailyTimeline.Application.Contracts;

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
        SaveDailyTimelineDayCommandHandler handler,
        ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var day = await handler.HandleAsync(currentUser.Id, date, request, cancellationToken);
        return TypedResults.Ok(new { data = day });
    }
}
