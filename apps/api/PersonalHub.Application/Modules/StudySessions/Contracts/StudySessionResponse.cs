using PersonalHub.Domain.SharedKernel;

namespace PersonalHub.Application.Modules.StudySessions.Contracts;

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
