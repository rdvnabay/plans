using FluentValidation;
using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Domain.Islam;
using PersonalHub.Modules.Islam.Application.Abstractions;
using PersonalHub.Modules.Islam.Application.Contracts;

namespace PersonalHub.Modules.Islam.Application.Commands.AddIslamNote;

public sealed class AddIslamNoteCommandHandler(
    IIslamRepository repository,
    IUnitOfWork unitOfWork,
    TimeProvider timeProvider,
    IValidator<AddIslamNoteCommand> validator)
{
    public async Task<IslamNoteDto> HandleAsync(
        AddIslamNoteCommand command,
        CancellationToken cancellationToken = default)
    {
        await validator.ValidateAndThrowAsync(command, cancellationToken).ConfigureAwait(false);

        var request = command.Request;
        var note = IslamStudyNote.Create(
            Guid.CreateVersion7(),
            command.UserId,
            request.TopicId,
            request.Title,
            request.Content,
            request.ReferenceSource,
            timeProvider.GetUtcNow().UtcDateTime);

        repository.AddNote(note);
        await unitOfWork.SaveChangesAsync(cancellationToken);

        return new IslamNoteDto(
            note.Id,
            note.TopicId,
            note.Title,
            note.Content,
            note.ReferenceSource,
            note.CreatedAt);
    }
}
