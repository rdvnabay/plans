namespace PersonalHub.Modules.DailyTimeline.Application.Contracts;

/// <summary>
/// Validated use-case input for an activity. HTTP request records are mapped to this type by the API layer.
/// </summary>
public sealed record DailyTimelineActivityData(
    Guid Id,
    string Title,
    string Type,
    string? Start,
    string? End,
    string? Note,
    Guid? LinkedBookId,
    string? LinkedBookTitle,
    string? SourceRecordId,
    string? SourceModuleKey,
    string? Status,
    int? PagesRead,
    string? SourceLabel = null,
    string? ExamType = null,
    string? TargetUnit = null,
    int? TargetValue = null,
    string? Category = null,
    Guid? RecurringPlanId = null) : IPlanContentRequest;
