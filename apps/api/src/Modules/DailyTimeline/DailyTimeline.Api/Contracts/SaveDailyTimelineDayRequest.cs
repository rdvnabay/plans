namespace PersonalHub.Modules.DailyTimeline.Api.Contracts;

/// <summary>HTTP request used to replace a day's schedule and optional rituals.</summary>
public sealed record SaveDailyTimelineDayRequest(
    string WakeTime,
    string SleepTime,
    IReadOnlyList<DailyTimelineActivityRequest> Activities,
    IReadOnlyList<Guid>? HandledRecurringPlanIds = null,
    int? ExpectedVersion = null,
    DayRitualsRequest? Rituals = null);
