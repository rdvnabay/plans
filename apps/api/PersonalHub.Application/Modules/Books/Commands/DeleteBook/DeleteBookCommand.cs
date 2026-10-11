namespace PersonalHub.Application.Modules.Books.Commands.DeleteBook;

public sealed record DeleteBookCommand(string UserId, Guid BookId);
