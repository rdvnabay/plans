namespace PersonalHub.Application.Modules.Books.Queries.GetBookById;

public sealed record GetBookByIdQuery(string UserId, Guid BookId);
