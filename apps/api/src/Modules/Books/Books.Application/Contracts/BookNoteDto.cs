namespace PersonalHub.Modules.Books.Application.Contracts;

public record BookNoteDto(
    Guid Id,
    Guid BookId,
    string Content,
    int? PageNumber,
    DateTime CreatedAt
);
