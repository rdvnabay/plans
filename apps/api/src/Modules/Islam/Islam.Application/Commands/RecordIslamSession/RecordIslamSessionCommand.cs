using PersonalHub.Modules.Islam.Application.Contracts;

namespace PersonalHub.Modules.Islam.Application.Commands.RecordIslamSession;

public sealed record RecordIslamSessionCommand(string UserId, CreateIslamSessionRequest Request);
