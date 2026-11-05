namespace PersonalHub.Modules.Books.Application.Commands.UpdateBook;

public sealed record UpdateBookCommand(
    string UserId,
    Guid BookId,
    string Title,
    string Author,
    string? Isbn,
    string? Category,
    int TotalPages,
    int CurrentPage,
    int Status);
