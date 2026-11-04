using PersonalHub.Modules.Books.Api.Contracts;

namespace PersonalHub.Modules.Books.Api.Endpoints.CreateBook;

public record CreateBookRequest(
    string Title,
    string Author,
    string? Isbn,
    string? Category,
    int TotalPages,
    BookStatus Status
);
