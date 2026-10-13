using PersonalHub.Application.DTOs;

namespace PersonalHub.Application.Modules.Islam.Commands.RecordQuranReadingProgress;

public sealed record RecordQuranReadingProgressCommand(string UserId, RecordQuranReadingRequest Request);
