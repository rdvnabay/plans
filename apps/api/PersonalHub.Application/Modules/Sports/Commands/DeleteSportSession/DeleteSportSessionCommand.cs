namespace PersonalHub.Application.Modules.Sports.Commands.DeleteSportSession;

public sealed record DeleteSportSessionCommand(string UserId, Guid SessionId);
