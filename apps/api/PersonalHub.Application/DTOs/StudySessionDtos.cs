using PersonalHub.Domain.Enums;

namespace PersonalHub.Application.DTOs;

public record CreateStudySessionRequest(
    ModuleType ModuleType,
    string SubjectId,
    string SubjectName,
    int DurationMinutes,
    int? CorrectCount,
    int? IncorrectCount,
    int? TotalCount,
    string? Notes
);

public record StudySessionResponse(
    Guid Id,
    string UserId,
    ModuleType ModuleType,
    string SubjectId,
    string SubjectName,
    int DurationMinutes,
    int? CorrectCount,
    int? IncorrectCount,
    int? TotalCount,
    string? Notes,
    DateTime CreatedAt
);
