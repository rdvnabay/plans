using PersonalHub.Application.Modules.StudySessions.Contracts;

namespace PersonalHub.Application.Modules.StudySessions.Commands.CreateStudySession;

public sealed record CreateStudySessionCommand(string UserId, CreateStudySessionRequest Request);
