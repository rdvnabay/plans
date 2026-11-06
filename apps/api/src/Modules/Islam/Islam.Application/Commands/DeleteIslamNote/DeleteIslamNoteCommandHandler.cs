using PersonalHub.BuildingBlocks.Application;
using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.Modules.Islam.Application.Abstractions;

namespace PersonalHub.Modules.Islam.Application.Commands.DeleteIslamNote;

/// <summary>Kullanıcının notunu siler; not yoksa veya başkasınınsa 404 verir.</summary>
internal sealed class DeleteIslamNoteCommandHandler(
    IIslamRepository repository,
    IIslamUnitOfWork unitOfWork) : ICommandHandler<DeleteIslamNoteCommand>
{
    public async Task HandleAsync(
        DeleteIslamNoteCommand command,
        CancellationToken cancellationToken = default)
    {
        var note = await repository.GetNoteAsync(command.UserId, command.NoteId, cancellationToken);

        if (note is null)
        {
            throw new UseCaseException(IslamErrors.StudyNoteNotFound);
        }

        repository.RemoveNote(note);
        await unitOfWork.SaveChangesAsync(cancellationToken);
    }
}
