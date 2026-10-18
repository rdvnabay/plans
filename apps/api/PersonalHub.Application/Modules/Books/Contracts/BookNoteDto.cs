namespace PersonalHub.Application.Modules.Books.Contracts;

public record BookNoteDto(
    Guid Id,
    Guid BookId,
    string Content,
    int? PageNumber,
    DateTime CreatedAt
);
