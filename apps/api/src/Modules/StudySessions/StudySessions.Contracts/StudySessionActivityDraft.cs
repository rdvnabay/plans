namespace PersonalHub.Modules.StudySessions.Contracts;

/// <summary>
/// Input used by consuming modules to add an activity without referencing a Domain entity.
/// </summary>
public sealed record StudySessionActivityDraft(
    Guid? Id,
    string UserId,
    StudySessionModule Module,
    string SubjectId,
    string SubjectName,
    int DurationMinutes,
    int? CorrectCount = null,
    int? IncorrectCount = null,
    int? EmptyCount = null,
    int? TotalCount = null,
    int? StartPage = null,
    int? EndPage = null,
    int? ReadingCycleNumber = null,
    string? Notes = null,
    Guid? SourceRecordId = null,
    Guid? PlanBlockId = null,
    DateTime? CreatedAt = null);
