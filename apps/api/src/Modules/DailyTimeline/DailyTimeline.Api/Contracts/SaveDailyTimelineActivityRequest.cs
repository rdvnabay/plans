using PersonalHub.Modules.DailyTimeline.Application.Contracts;

namespace PersonalHub.Modules.DailyTimeline.Api.Contracts;

/// <summary>HTTP request used to add or update a single daily activity.</summary>
public sealed record SaveDailyTimelineActivityRequest(
    string Title,
    string Type,
    string? Start = null,
    string? End = null,
    string? Note = null,
    Guid? LinkedBookId = null,
    string? LinkedBookTitle = null,
    string? SourceRecordId = null,
    string? SourceModuleKey = null,
    string? SourceLabel = null,
    string? ExamType = null,
    string? TargetUnit = null,
    int? TargetValue = null,
    string? Status = null,
    int? PagesRead = null,
    string? Category = null) : IPlanContentRequest;
