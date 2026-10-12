using PersonalHub.Application.Modules.Islam.Contracts;

namespace PersonalHub.Application.Modules.Islam.RecordSession;

public sealed record RecordIslamSessionCommand(string UserId, CreateIslamSessionRequest Request);
