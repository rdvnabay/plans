namespace PersonalHub.Modules.Sports.Application.Commands.DeleteSportSession;

public sealed record DeleteSportSessionCommand(string UserId, Guid SessionId);
