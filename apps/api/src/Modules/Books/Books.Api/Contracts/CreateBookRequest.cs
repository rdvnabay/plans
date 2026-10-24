using PersonalHub.Domain.Books;

namespace PersonalHub.Modules.Books.Api.Contracts;

public record CreateBookRequest(
    string Title,
    string Author,
    string? Isbn,
    string? Category,
    int TotalPages,
    BookStatus Status
);
