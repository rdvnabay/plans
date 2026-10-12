using PersonalHub.Application.Modules.Islam.Contracts;

namespace PersonalHub.Application.Modules.Islam.Notes;

public sealed record AddIslamNoteCommand(string UserId, CreateIslamNoteRequest Request);
