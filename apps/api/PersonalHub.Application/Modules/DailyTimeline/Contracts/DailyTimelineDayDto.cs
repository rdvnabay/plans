namespace PersonalHub.Application.Modules.DailyTimeline.Contracts;

public sealed record DailyTimelineDayDto(
    DateOnly Date,
    string WakeTime,
    string SleepTime,
    IReadOnlyList<DailyTimelineActivityDto> Activities,
    // Gün hiç kaydedilmemişse (yalnızca tekrar örnekleri varsa) boş.
    DateTime? UpdatedAt,
    IReadOnlyList<Guid> HandledRecurringPlanIds,
    // Kayıt yoksa 0.
    int Version,
    DateTime? StartedAt = null,
    DateTime? ClosedAt = null,
    int? Mood = null,
    string? Note = null);
