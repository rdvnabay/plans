namespace PersonalHub.Modules.StudySessions.Api.Endpoints.UpdateExamStudySession;

public sealed record UpdateExamStudySessionRequest(
    int DurationMinutes,
    int CorrectCount,
    int IncorrectCount,
    int EmptyCount,
    string? Notes);