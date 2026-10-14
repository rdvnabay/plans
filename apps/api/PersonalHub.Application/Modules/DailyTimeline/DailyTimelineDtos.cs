namespace PersonalHub.Application.Modules.DailyTimeline;

public sealed record DailyTimelineActivityRequest(
    Guid Id,
    string Title,
    string Type,
    string Start,
    string End,
    string? Note,
    Guid? LinkedBookId,
    string? LinkedBookTitle,
    string? SourceRecordId,
    string? SourceModuleKey,
    string? Status,
    int? PagesRead);

public sealed record SaveDailyTimelineDayRequest(
    string WakeTime,
    string SleepTime,
    IReadOnlyList<DailyTimelineActivityRequest> Activities);

public sealed record DailyTimelineActivityDto(
    Guid Id,
    string Title,
    string Type,
    string Start,
    string End,
    string Note,
    Guid? LinkedBookId,
    string? LinkedBookTitle,
    string? SourceRecordId,
    string? SourceModuleKey,
    string Status,
    int? PagesRead);

public sealed record DailyTimelineDayDto(
    DateOnly Date,
    string WakeTime,
    string SleepTime,
    IReadOnlyList<DailyTimelineActivityDto> Activities,
    DateTime UpdatedAt);
