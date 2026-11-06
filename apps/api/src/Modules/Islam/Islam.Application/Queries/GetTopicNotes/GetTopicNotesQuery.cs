using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.Islam.Application.Contracts;

namespace PersonalHub.Modules.Islam.Application.Queries.GetTopicNotes;

public sealed record GetTopicNotesQuery(
    string UserId,
    string TopicId) : IQuery<IReadOnlyList<IslamNoteDto>>;
