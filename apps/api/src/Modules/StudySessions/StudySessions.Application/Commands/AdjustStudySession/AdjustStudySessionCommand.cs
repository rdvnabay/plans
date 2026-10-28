namespace PersonalHub.Modules.StudySessions.Application.Commands.AdjustStudySession;

public sealed record AdjustStudySessionCommand(
    string UserId,
    Guid SessionId,
    DateTimeOffset? SessionDate,
    int? DurationMinutes,
    string? SubjectName = null,
    int? StartPage = null,
    int? EndPage = null,
    string? Notes = null);
