using PersonalHub.Domain.Books;

namespace PersonalHub.Application.Modules.Books.Contracts;

public record CreateBookRequest(
    string Title,
    string Author,
    string? Isbn,
    string? Category,
    int TotalPages,
    BookStatus Status
);
