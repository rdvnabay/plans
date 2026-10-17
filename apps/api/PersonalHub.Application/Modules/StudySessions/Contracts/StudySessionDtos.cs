using PersonalHub.Domain.Enums;

namespace PersonalHub.Application.Modules.StudySessions.Contracts;

public sealed record CreateStudySessionRequest(
    ModuleType ModuleType,
    string SubjectId,
    string SubjectName,
    int DurationMinutes,
    int? CorrectCount,
    int? IncorrectCount,
    int? EmptyCount,
    int? TotalCount,
    string? Notes,
    DateTimeOffset? SessionDate = null,
    // Karşılanan günlük plan bloğu; eski istemciler göndermez.
    Guid? PlanBlockId = null);

public sealed record UpdateExamStudySessionRequest(
    int DurationMinutes,
    int CorrectCount,
    int IncorrectCount,
    int EmptyCount,
    string? Notes);

public sealed record StudySessionResponse(
    Guid Id,
    string UserId,
    ModuleType ModuleType,
    string SubjectId,
    string SubjectName,
    int DurationMinutes,
    int? CorrectCount,
    int? IncorrectCount,
    int? EmptyCount,
    int? TotalCount,
    string? Notes,
    DateTime CreatedAt);
