using PersonalHub.Domain.Books;

namespace PersonalHub.Modules.Books.Api.Contracts;

public record UpdateBookRequest(
    string Title,
    string Author,
    string? Isbn,
    string? Category,
    int TotalPages,
    int CurrentPage,
    BookStatus Status
);
