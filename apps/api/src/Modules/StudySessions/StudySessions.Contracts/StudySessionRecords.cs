namespace PersonalHub.Modules.StudySessions.Contracts;

/// <summary>Read-only activity data shared with consuming modules.</summary>
public sealed record StudySessionRecord(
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

/// <summary>Input for adding an activity without exposing the StudySession domain entity.</summary>
public sealed record StudySessionActivityDraft(
    Guid Id,
    string UserId,
    StudySessionModule Module,
    string SubjectId,
    string SubjectName,
    int DurationMinutes,
    DateTime CreatedAt,
    int? CorrectCount = null,
    int? IncorrectCount = null,
    int? EmptyCount = null,
    int? TotalCount = null,
    int? StartPage = null,
    int? EndPage = null,
    int? ReadingCycleNumber = null,
    string? Notes = null,
    Guid? SourceRecordId = null,
    Guid? PlanBlockId = null);

/// <summary>Minimal session data consumed by goal progress calculations.</summary>
public sealed record GoalStudySessionRecord(
    StudySessionModule Module,
    int DurationMinutes,
    DateTime CreatedAt);

public sealed record StudySessionModuleTotal(
    StudySessionModule Module,
    int TotalMinutes,
    int SessionCount);

/// <summary>Dashboard projection; no persistence or domain types cross the module boundary.</summary>
public sealed record StudySessionDashboardSnapshot(
    IReadOnlyList<StudySessionModuleTotal> ModuleTotals,
    IReadOnlyList<StudySessionRecord> RecentSessions,
    IReadOnlyList<StudySessionRecord> TrendSessions,
    IReadOnlyList<DateTime> ActivityInstants,
    int CurrentWeekMinutes);
