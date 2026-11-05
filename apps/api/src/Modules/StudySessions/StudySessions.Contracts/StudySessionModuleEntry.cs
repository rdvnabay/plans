namespace PersonalHub.Modules.StudySessions.Contracts;

/// <summary>
/// Read-only activity data shared with a consuming module.
/// This model deliberately excludes StudySessions Domain entities.
/// </summary>
public sealed record StudySessionModuleEntry(
    Guid Id,
    string UserId,
    string SubjectId,
    string SubjectName,
    int DurationMinutes,
    int? CorrectCount,
    int? IncorrectCount,
    int? EmptyCount,
    int? TotalCount,
    string? Notes,
    DateTime CreatedAt);
