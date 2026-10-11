namespace PersonalHub.Application.Modules.StudySessions.Commands.DeleteStudySession;

public sealed record DeleteStudySessionCommand(string UserId, Guid SessionId);
