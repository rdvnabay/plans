using PersonalHub.Domain.Enums;

namespace PersonalHub.Application.DTOs;

public record CreateStudySessionRequest(
    ModuleType ModuleType,
    string SubjectId,
    string SubjectName,
    int DurationMinutes,
    int? CorrectCount,
    int? IncorrectCount,
    int? EmptyCount,
    int? TotalCount,
    string? Notes,
    DateTimeOffset? SessionDate = null
);

public sealed record UpdateExamStudySessionRequest(
    int DurationMinutes,
    int CorrectCount,
    int IncorrectCount,
    int EmptyCount,
    string? Notes);

public record StudySessionResponse(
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
    DateTime CreatedAt
);
