namespace PersonalHub.Modules.Books.Application.Commands.CreateBook;

internal sealed record CreateBookCommand(string UserId, string Title, string Author, string? Isbn, string? Category, int TotalPages, PersonalHub.Domain.Books.BookStatus Status);
