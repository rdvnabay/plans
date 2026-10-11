using PersonalHub.Application.DTOs;

namespace PersonalHub.Application.Modules.Sports.Commands.RecordSportSession;

public sealed record RecordSportSessionCommand(string UserId, CreateSportSessionRequest Request);
