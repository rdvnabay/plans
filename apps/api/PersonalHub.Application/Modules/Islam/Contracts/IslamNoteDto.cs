namespace PersonalHub.Application.Modules.Islam.Contracts;

public sealed record IslamNoteDto(
    Guid Id,
    string TopicId,
    string Title,
    string Content,
    string? ReferenceSource,
    DateTime CreatedAt);
