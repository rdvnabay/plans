namespace PersonalHub.Modules.StudySessions.Contracts;

/// <summary>
/// Transport-neutral activity record shared across module boundaries.
/// </summary>
public sealed record StudySessionActivity(
    Guid Id,
    string UserId,
    StudySessionModule Module,
    string SubjectId,
    string SubjectName,
    int DurationMinutes,
    int? CorrectCount,
    int? IncorrectCount,
    int? EmptyCount,
    int? TotalCount,
    int? StartPage,
    int? EndPage,
    int? ReadingCycleNumber,
    string? Notes,
    Guid? SourceRecordId,
    Guid? PlanBlockId,
    DateTime CreatedAt,
    DateTime UpdatedAt);
