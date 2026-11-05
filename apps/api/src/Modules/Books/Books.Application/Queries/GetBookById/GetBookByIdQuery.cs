using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.Books.Application.Contracts;

namespace PersonalHub.Modules.Books.Application.Queries.GetBookById;

public sealed record GetBookByIdQuery(string UserId, Guid BookId) : IQuery<BookDetailDto>;
