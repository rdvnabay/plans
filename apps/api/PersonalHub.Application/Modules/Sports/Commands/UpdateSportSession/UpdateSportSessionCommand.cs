using PersonalHub.Application.Modules.Sports.Contracts;

namespace PersonalHub.Application.Modules.Sports.Commands.UpdateSportSession;

public sealed record UpdateSportSessionCommand(string UserId, Guid SessionId, UpdateSportSessionRequest Request);
