namespace PersonalHub.Application.Modules.Islam.Contracts;

public sealed record CreateIslamNoteRequest(
    string TopicId,
    string Title,
    string Content,
    string? ReferenceSource);
