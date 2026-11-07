using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Domain.Islam;
using PersonalHub.Modules.Islam.Application.Abstractions;
using PersonalHub.Modules.Islam.Application.Contracts;

namespace PersonalHub.Modules.Islam.Application.Commands.AddIslamNote;

internal sealed class AddIslamNoteCommandHandler(
    IIslamRepository repository,
    IIslamUnitOfWork unitOfWork,
    TimeProvider timeProvider) : ICommandHandler<AddIslamNoteCommand, IslamNoteDto>
{
    public async Task<IslamNoteDto> HandleAsync(
        AddIslamNoteCommand command,
        CancellationToken cancellationToken = default)
    {
        var note = IslamStudyNote.Create(
            IslamStudyNoteId.New(),
            command.UserId,
            new IslamTopicId(command.TopicId),
            command.Title,
            command.Content,
            command.ReferenceSource,
            timeProvider.GetUtcNow().UtcDateTime);

        repository.AddNote(note);
        await unitOfWork.SaveChangesAsync(cancellationToken);

        return new IslamNoteDto(
            note.Id.Value,
            note.TopicId.Value,
            note.Title,
            note.Content,
            note.ReferenceSource,
            note.CreatedAt);
    }
}
