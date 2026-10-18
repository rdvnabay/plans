using PersonalHub.Application.Modules.Books.Contracts;

namespace PersonalHub.Application.Modules.Books.Commands.UpdateBook;

public sealed record UpdateBookCommand(string UserId, Guid BookId, UpdateBookRequest Request);
