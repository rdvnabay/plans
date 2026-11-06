using PersonalHub.BuildingBlocks.Application;

namespace PersonalHub.Modules.Islam.Application.Commands.DeleteIslamNote;

public sealed record DeleteIslamNoteCommand(string UserId, Guid NoteId) : ICommand;
