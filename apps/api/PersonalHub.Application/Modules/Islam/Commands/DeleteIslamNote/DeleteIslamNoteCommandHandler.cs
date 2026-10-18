using PersonalHub.Application.Modules.Islam.Abstractions;

namespace PersonalHub.Application.Modules.Islam.Commands.DeleteIslamNote;

public sealed class DeleteIslamNoteCommandHandler(IIslamRepository repository)
{
    public Task HandleAsync(DeleteIslamNoteCommand command, CancellationToken cancellationToken = default) =>
        repository.DeleteNoteAsync(command.UserId, command.NoteId, cancellationToken);
}
