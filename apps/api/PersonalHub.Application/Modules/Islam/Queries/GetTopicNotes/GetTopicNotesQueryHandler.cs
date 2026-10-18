using PersonalHub.Application.Modules.Islam.Abstractions;
using PersonalHub.Application.Modules.Islam.Contracts;

namespace PersonalHub.Application.Modules.Islam.Queries.GetTopicNotes;

public sealed class GetTopicNotesQueryHandler(IIslamRepository repository)
{
    public async Task<IReadOnlyList<IslamNoteDto>> HandleAsync(
        GetTopicNotesQuery query,
        CancellationToken cancellationToken = default)
    {
        var notes = await repository.GetNotesByTopicAsync(query.UserId, query.TopicId, cancellationToken);
        return notes.Select(note => new IslamNoteDto(
            note.Id,
            note.TopicId,
            note.Title,
            note.Content,
            note.ReferenceSource,
            note.CreatedAt)).ToArray();
    }
}
