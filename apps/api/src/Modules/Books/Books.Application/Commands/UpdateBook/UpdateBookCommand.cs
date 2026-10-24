namespace PersonalHub.Modules.Books.Application.Commands.UpdateBook;

internal sealed record UpdateBookCommand(string UserId, Guid BookId, string Title, string Author, string? Isbn, string? Category, int TotalPages, int CurrentPage, PersonalHub.Domain.Books.BookStatus Status);
