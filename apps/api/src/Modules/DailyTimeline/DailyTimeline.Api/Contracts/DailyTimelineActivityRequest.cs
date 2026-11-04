using PersonalHub.Modules.DailyTimeline.Application.Contracts;

namespace PersonalHub.Modules.DailyTimeline.Api.Contracts;

/// <summary>HTTP representation of an activity in a full-day save request.</summary>
public sealed record DailyTimelineActivityRequest(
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
