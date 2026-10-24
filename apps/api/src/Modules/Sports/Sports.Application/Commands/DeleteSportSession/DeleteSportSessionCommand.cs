namespace PersonalHub.Modules.Sports.Application.Commands.DeleteSportSession;

internal sealed record DeleteSportSessionCommand(string UserId, Guid SessionId);
