using PersonalHub.Application.Modules.Islam.Contracts;

namespace PersonalHub.Application.Modules.Islam.Commands.RecordIslamSession;

public sealed record RecordIslamSessionCommand(string UserId, CreateIslamSessionRequest Request);
