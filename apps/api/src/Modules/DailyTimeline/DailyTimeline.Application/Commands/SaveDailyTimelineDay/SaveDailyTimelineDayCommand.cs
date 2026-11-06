using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.DailyTimeline.Application.Contracts;
using PersonalHub.Modules.DailyTimeline.Contracts;

namespace PersonalHub.Modules.DailyTimeline.Application.Commands.SaveDailyTimelineDay;

public sealed record SaveDailyTimelineDayCommand(
    string UserId,
    DateOnly Date,
    string WakeTime,
    string SleepTime,
    IReadOnlyList<DailyTimelineActivityRequest> Activities,
    IReadOnlyList<Guid>? HandledRecurringPlanIds = null,
    int? ExpectedVersion = null,
    DayRitualsRequest? Rituals = null) : ICommand<DailyTimelineDayDto>;
