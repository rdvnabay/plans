using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Domain.Books;
using PersonalHub.Modules.Books.Application.Contracts;

namespace PersonalHub.Modules.Books.Application.Queries.ListBooks;

public sealed record ListBooksQuery(
    string UserId,
    string? Query = null,
    BookStatus? Status = null,
    int Limit = 20,
    string? Cursor = null) : IQuery<PagedBooksDto>;
