using PersonalHub.Application.Modules.Islam.Contracts;

namespace PersonalHub.Application.Modules.Islam.Commands.AddIslamNote;

public sealed record AddIslamNoteCommand(string UserId, CreateIslamNoteRequest Request);
