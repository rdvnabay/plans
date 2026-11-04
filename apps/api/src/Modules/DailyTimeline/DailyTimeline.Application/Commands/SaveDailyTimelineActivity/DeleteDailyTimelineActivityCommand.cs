using PersonalHub.BuildingBlocks.Application;

namespace PersonalHub.Modules.DailyTimeline.Application.Commands.SaveDailyTimelineActivity;

public sealed record DeleteDailyTimelineActivityCommand(
    Guid UserId,
    DateOnly Date,
    Guid ActivityId) : ICommand;
