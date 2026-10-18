using PersonalHub.Application.Modules.Sports.Contracts;

namespace PersonalHub.Application.Modules.Sports.Commands.RecordSportSession;

public sealed record RecordSportSessionCommand(string UserId, CreateSportSessionRequest Request);
