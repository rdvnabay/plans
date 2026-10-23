using PersonalHub.Application.Modules.Sports.Contracts;

namespace PersonalHub.Application.Modules.Sports.Commands.PatchSportSession;

public sealed record PatchSportSessionCommand(string UserId, Guid SessionId, PatchSportSessionRequest Request);
