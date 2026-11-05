using PersonalHub.BuildingBlocks.Application;

namespace PersonalHub.Modules.Books.Application.Commands.UpdateBook;

public sealed record UpdateBookCommand(
    string UserId,
    Guid BookId,
    string Title,
    string Author,
    int TotalPages,
    int CurrentPage,
    int Status) : ICommand<Guid>;
