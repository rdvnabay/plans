namespace PersonalHub.Modules.Islam.Application.Contracts;

public sealed record IslamNoteDto(
    Guid Id,
    string TopicId,
    string Title,
    string Content,
    string? ReferenceSource,
    DateTime CreatedAt);
