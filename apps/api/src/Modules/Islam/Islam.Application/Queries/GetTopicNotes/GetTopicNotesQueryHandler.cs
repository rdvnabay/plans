using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Domain.Islam;
using PersonalHub.Modules.Islam.Application.Abstractions;
using PersonalHub.Modules.Islam.Application.Contracts;

namespace PersonalHub.Modules.Islam.Application.Queries.GetTopicNotes;

internal sealed class GetTopicNotesQueryHandler(
    IIslamRepository repository) : IQueryHandler<GetTopicNotesQuery, IReadOnlyList<IslamNoteDto>>
{
    public async Task<IReadOnlyList<IslamNoteDto>> HandleAsync(
        GetTopicNotesQuery query,
        CancellationToken cancellationToken = default)
    {
        var notes = await repository.GetNotesByTopicAsync(query.UserId, new IslamTopicId(query.TopicId), cancellationToken);
        return notes.Select(note => new IslamNoteDto(
            note.Id.Value,
            note.TopicId.Value,
            note.Title,
            note.Content,
            note.ReferenceSource,
            note.CreatedAt)).ToArray();
    }
}
