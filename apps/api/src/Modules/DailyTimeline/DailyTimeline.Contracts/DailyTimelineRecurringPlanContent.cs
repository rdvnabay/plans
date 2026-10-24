namespace PersonalHub.Modules.DailyTimeline.Contracts;

/// <summary>Domain-independent recurring plan projection used by DailyTimeline integration operations.</summary>
public sealed record DailyTimelineRecurringPlanContent(
    Guid RecurringPlanId,
    Guid ActivityId,
    string Title,
    string Type,
    string? Start,
    string? End,
    string Note,
    Guid? LinkedBookId,
    string? LinkedBookTitle,
    string? SourceRecordId,
    string? SourceModuleKey,
    string? SourceLabel,
    string? ExamType,
    string? TargetUnit,
    int? TargetValue,
    string? Category);
