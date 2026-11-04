using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.DailyTimeline.Application.Contracts;
using PersonalHub.Modules.DailyTimeline.Contracts;

namespace PersonalHub.Modules.DailyTimeline.Application.Commands.SaveDailyTimelineActivity;

public sealed record UpdateDailyTimelineActivityCommand(
    Guid UserId,
    DateOnly Date,
    Guid ActivityId,
    SaveDailyTimelineActivityRequest Request) : ICommand<DailyTimelineDayDto>;
