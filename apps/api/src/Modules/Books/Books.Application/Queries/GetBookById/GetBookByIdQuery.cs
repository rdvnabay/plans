namespace PersonalHub.Modules.Books.Application.Queries.GetBookById;

public sealed record GetBookByIdQuery(string UserId, Guid BookId);
