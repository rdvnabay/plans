using PersonalHub.Modules.Islam.Application.Contracts;

namespace PersonalHub.Modules.Islam.Application.Commands.RecordQuranReadingProgress;

public sealed record RecordQuranReadingProgressCommand(string UserId, RecordQuranReadingRequest Request);
