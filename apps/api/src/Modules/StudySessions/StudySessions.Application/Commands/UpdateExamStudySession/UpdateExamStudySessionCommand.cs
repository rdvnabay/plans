using PersonalHub.BuildingBlocks.Application;

namespace PersonalHub.Modules.StudySessions.Application.Commands.UpdateExamStudySession;

public sealed record UpdateExamStudySessionCommand(
    string UserId,
    Guid SessionId,
    int DurationMinutes,
    int CorrectCount,
    int IncorrectCount,
    int EmptyCount,
    string? Notes) : ICommand;
