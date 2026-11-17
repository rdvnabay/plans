namespace PersonalHub.Modules.Books.Application.Contracts;

public sealed record PagedBooksDto(
    IReadOnlyList<BookItemDto> Items,
    string? NextCursor);
