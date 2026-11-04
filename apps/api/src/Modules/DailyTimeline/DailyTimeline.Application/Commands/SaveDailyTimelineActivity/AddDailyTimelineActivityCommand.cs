using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.DailyTimeline.Application.Contracts;

namespace PersonalHub.Modules.DailyTimeline.Application.Commands.SaveDailyTimelineActivity;

internal sealed record AddDailyTimelineActivityCommand(
    Guid UserId,
    DateOnly Date,
    DailyTimelineActivityData Activity) : ICommand<Guid>;
