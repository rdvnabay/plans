using PersonalHub.Modules.DailyTimeline.Application.Queries.GetDailyTimelineDay;
using PersonalHub.Modules.DailyTimeline.Contracts;

namespace PersonalHub.Modules.DailyTimeline.Api.Endpoints;

internal sealed class GetDailyTimelineDayEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapGet("/{date}", HandleAsync);
    }

    private static async Task<IResult> HandleAsync(
        DateOnly date,
        IQueryHandler<GetDailyTimelineDayQuery, DailyTimelineDayDto?> handler,
        ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var day = await handler.HandleAsync(
            new GetDailyTimelineDayQuery(currentUser.Id, date),
            cancellationToken);

        return TypedResults.Ok(new { data = day });
    }
}
