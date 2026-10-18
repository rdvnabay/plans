using PersonalHub.Application.Modules.StudySessions.Contracts;

namespace PersonalHub.Application.Modules.StudySessions.Commands.AdjustStudySession;

public sealed record AdjustStudySessionCommand(string UserId, Guid SessionId, AdjustStudySessionRequest Request);
