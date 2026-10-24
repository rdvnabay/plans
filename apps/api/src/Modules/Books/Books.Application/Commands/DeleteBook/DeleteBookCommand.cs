namespace PersonalHub.Modules.Books.Application.Commands.DeleteBook;

internal sealed record DeleteBookCommand(string UserId, Guid BookId);
