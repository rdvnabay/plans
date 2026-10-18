using PersonalHub.Application.Modules.Tech.Contracts;

namespace PersonalHub.Application.Modules.Tech.Commands.RecordTechSession;

public sealed record RecordTechSessionCommand(string UserId, RecordTechSessionRequest Request);
