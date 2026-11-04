using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.DailyTimeline.Application.Contracts;

namespace PersonalHub.Modules.DailyTimeline.Application.Commands.SaveDailyTimelineActivity;

internal sealed record UpdateDailyTimelineActivityCommand(
    Guid UserId,
    DateOnly Date,
    Guid ActivityId,
    SaveDailyTimelineActivityRequest Request) : ICommand;
