using PersonalHub.Application.Modules.Islam.Contracts;
using PersonalHub.Domain.Entities;

namespace PersonalHub.Application.Modules.Islam.Notes;

public sealed class AddIslamNoteCommandHandler(
    IIslamRepository repository,
    TimeProvider timeProvider)
{
    public async Task<IslamNoteDto> HandleAsync(
        AddIslamNoteCommand command,
        CancellationToken cancellationToken = default)
    {
        var request = command.Request;
        var note = IslamStudyNote.Create(
            command.UserId,
            request.TopicId,
            request.Title,
            request.Content,
            request.ReferenceSource,
            timeProvider.GetUtcNow().UtcDateTime);
        await repository.AddNoteAsync(note, cancellationToken);

        return new IslamNoteDto(
            note.Id,
            note.TopicId,
            note.Title,
            note.Content,
            note.ReferenceSource,
            note.CreatedAt);
    }
}
