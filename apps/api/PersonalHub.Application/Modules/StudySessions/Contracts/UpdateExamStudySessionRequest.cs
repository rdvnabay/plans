namespace PersonalHub.Application.Modules.StudySessions.Contracts;

public sealed record UpdateExamStudySessionRequest(
    int DurationMinutes,
    int CorrectCount,
    int IncorrectCount,
    int EmptyCount,
    string? Notes);
