namespace PersonalHub.Application.Modules.Islam.Notes;

public sealed class DeleteIslamNoteCommandHandler(IIslamRepository repository)
{
    public Task HandleAsync(DeleteIslamNoteCommand command, CancellationToken cancellationToken = default) =>
        repository.DeleteNoteAsync(command.UserId, command.NoteId, cancellationToken);
}
