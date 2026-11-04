using PersonalHub.BuildingBlocks.Application;

namespace PersonalHub.Modules.DailyTimeline.Application.Commands.SaveDailyTimelineActivity;

internal sealed record DeleteDailyTimelineActivityCommand(
    Guid UserId,
    DateOnly Date,
    Guid ActivityId) : ICommand;
