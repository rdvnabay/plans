namespace PersonalHub.Modules.Books.Application.Queries.GetBookById;

internal sealed record GetBookByIdQuery(string UserId, Guid BookId);
