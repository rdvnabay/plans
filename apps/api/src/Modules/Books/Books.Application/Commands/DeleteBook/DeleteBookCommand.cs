using PersonalHub.BuildingBlocks.Application;

namespace PersonalHub.Modules.Books.Application.Commands.DeleteBook;

public sealed record DeleteBookCommand(string UserId, Guid BookId) : ICommand;
