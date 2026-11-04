using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.DailyTimeline.Contracts;

namespace PersonalHub.Modules.DailyTimeline.Application.Queries.GetDailyTimelineDay;

public sealed record GetDailyTimelineDayQuery(
    Guid UserId,
    DateOnly Date) : IQuery<DailyTimelineDayDto?>;
