namespace PersonalHub.Modules.DailyTimeline.Contracts;

/// <summary>Domain-independent plan content used for DailyTimeline integration operations.</summary>
public sealed record DailyTimelinePlanContent(
    string Title,
    string Type,
    string? Start,
    string? End,
    string? Note,
    Guid? LinkedBookId,
    string? LinkedBookTitle,
    string? SourceRecordId,
    string? SourceModuleKey,
    string? SourceLabel,
    string? ExamType,
    string? TargetUnit,
    int? TargetValue,
    string? Category);
