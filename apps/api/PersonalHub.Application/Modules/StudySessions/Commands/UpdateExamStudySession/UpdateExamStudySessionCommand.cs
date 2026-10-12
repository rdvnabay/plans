using PersonalHub.Application.Modules.StudySessions.Contracts;

namespace PersonalHub.Application.Modules.StudySessions.Commands.UpdateExamStudySession;

public sealed record UpdateExamStudySessionCommand(string UserId, Guid SessionId, UpdateExamStudySessionRequest Request);
