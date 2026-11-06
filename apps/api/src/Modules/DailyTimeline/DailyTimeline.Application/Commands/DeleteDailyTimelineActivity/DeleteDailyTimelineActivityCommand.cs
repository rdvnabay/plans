using PersonalHub.BuildingBlocks.Application;

namespace PersonalHub.Modules.DailyTimeline.Application.Commands.DeleteDailyTimelineActivity;

public sealed record DeleteDailyTimelineActivityCommand(
    string UserId,
    DateOnly Date,
    Guid ActivityId) : ICommand;
