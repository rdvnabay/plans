using PersonalHub.Application.Abstractions;
using PersonalHub.Application.Modules.Islam.Abstractions;

namespace PersonalHub.Application.Modules.Islam.Commands.DeleteIslamNote;

/// <summary>Kullanıcının notunu siler; not yoksa veya başkasınınsa 404 verir.</summary>
public sealed class DeleteIslamNoteCommandHandler(IIslamRepository repository, IUnitOfWork unitOfWork)
{
    public async Task HandleAsync(DeleteIslamNoteCommand command, CancellationToken cancellationToken = default)
    {
        var note = await repository.GetNoteAsync(command.UserId, command.NoteId, cancellationToken);
        if (note is null)
            throw new KeyNotFoundException($"Islam study note not found: {command.NoteId}");

        repository.RemoveNote(note);
        await unitOfWork.SaveChangesAsync(cancellationToken);
    }
}
