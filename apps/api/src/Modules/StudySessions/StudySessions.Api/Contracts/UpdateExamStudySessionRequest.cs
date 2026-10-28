namespace PersonalHub.Modules.StudySessions.Api.Contracts;

public sealed record UpdateExamStudySessionRequest(
    int DurationMinutes,
    int CorrectCount,
    int IncorrectCount,
    int EmptyCount,
    string? Notes);
