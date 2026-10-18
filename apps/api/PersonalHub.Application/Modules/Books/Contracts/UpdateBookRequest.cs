using PersonalHub.Domain.Books;

namespace PersonalHub.Application.Modules.Books.Contracts;

public record UpdateBookRequest(
    string Title,
    string Author,
    string? Isbn,
    string? Category,
    int TotalPages,
    int CurrentPage,
    BookStatus Status
);
