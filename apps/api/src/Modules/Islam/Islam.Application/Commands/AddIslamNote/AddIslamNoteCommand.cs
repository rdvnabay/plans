using PersonalHub.Modules.Islam.Application.Contracts;

namespace PersonalHub.Modules.Islam.Application.Commands.AddIslamNote;

public sealed record AddIslamNoteCommand(string UserId, CreateIslamNoteRequest Request);
