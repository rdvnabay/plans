using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.DailyTimeline.Application.Contracts;

namespace PersonalHub.Modules.DailyTimeline.Application.Commands.SaveDailyTimelineDay;

internal sealed record SaveDailyTimelineDayCommand(
    Guid UserId,
    DateOnly Date,
    string WakeTime,
    string SleepTime,
    IReadOnlyList<DailyTimelineActivityRequest> Activities,
    IReadOnlyList<Guid>? HandledRecurringPlanIds,
    int? ExpectedVersion,
    DayRitualsRequest? Rituals) : ICommand;
