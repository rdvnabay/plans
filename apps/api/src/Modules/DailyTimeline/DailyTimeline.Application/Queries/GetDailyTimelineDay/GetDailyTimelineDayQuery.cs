using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.DailyTimeline.Contracts;

namespace PersonalHub.Modules.DailyTimeline.Application.Queries.GetDailyTimelineDay;

internal sealed record GetDailyTimelineDayQuery(
    Guid UserId,
    DateOnly Date) : IQuery<GetDailyTimelineDayResponse>;

internal sealed record GetDailyTimelineDayResponse(DailyTimelineDayDto? Day);
