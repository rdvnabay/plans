using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.DailyTimeline.Application.Contracts;
using PersonalHub.Modules.DailyTimeline.Contracts;

namespace PersonalHub.Modules.DailyTimeline.Application.Commands.SaveDailyTimelineActivity;

public sealed record AddDailyTimelineActivityCommand(
    Guid UserId,
    DateOnly Date,
    SaveDailyTimelineActivityRequest Request) : ICommand<AddedDailyTimelineActivity>;

public sealed record AddedDailyTimelineActivity(Guid ActivityId, DailyTimelineDayDto Day);
