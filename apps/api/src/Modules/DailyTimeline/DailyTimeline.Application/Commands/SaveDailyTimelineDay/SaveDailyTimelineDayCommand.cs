using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.DailyTimeline.Application.Contracts;

namespace PersonalHub.Modules.DailyTimeline.Application.Commands.SaveDailyTimelineDay;

internal sealed record SaveDailyTimelineDayCommand(
    Guid UserId,
    DateOnly Date,
    string WakeTime,
    string SleepTime,
    IReadOnlyList<DailyTimelineActivityData> Activities,
    IReadOnlyList<Guid>? HandledRecurringPlanIds,
    int? ExpectedVersion,
    DayRitualsData? Rituals) : ICommand;
