namespace PersonalHub.Modules.Books.Api.Endpoints.CreateBook;

public record CreateBookRequest(
    string Title,
    string Author,
    int TotalPages
);
