using PersonalHub.Application.DTOs;

namespace PersonalHub.Application.Modules.Sports.Commands.UpdateSportSession;

public sealed record UpdateSportSessionCommand(string UserId, Guid SessionId, UpdateSportSessionRequest Request);
