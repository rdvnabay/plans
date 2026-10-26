namespace PersonalHub.Modules.Islam.Application.Abstractions;

public sealed record IslamActivitySession(
    Guid Id,
    string UserId,
    string SubjectId,
    string SubjectName,
    int DurationMinutes,
    string? Notes,
    DateTime CreatedAt);
