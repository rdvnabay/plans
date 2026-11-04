using PersonalHub.Modules.Books.Api.Contracts;

namespace PersonalHub.Modules.Books.Api.Endpoints.UpdateBook;

public record UpdateBookRequest(
    string Title,
    string Author,
    string? Isbn,
    string? Category,
    int TotalPages,
    int CurrentPage,
    BookStatus Status
);
