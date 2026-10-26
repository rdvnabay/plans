namespace PersonalHub.Modules.Islam.Application.Contracts;

public sealed record CreateIslamNoteRequest(
    string TopicId,
    string Title,
    string Content,
    string? ReferenceSource);
