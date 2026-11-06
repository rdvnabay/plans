using PersonalHub.BuildingBlocks.Application;

namespace PersonalHub.Modules.StudySessions.Application.Commands.DeleteStudySession;

public sealed record DeleteStudySessionCommand(string UserId, Guid SessionId) : ICommand;
