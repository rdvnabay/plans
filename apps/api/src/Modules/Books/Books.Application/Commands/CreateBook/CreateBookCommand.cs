using PersonalHub.BuildingBlocks.Application;

namespace PersonalHub.Modules.Books.Application.Commands.CreateBook;

public sealed record CreateBookCommand(
    string UserId,
    string Title,
    string Author,
    int TotalPages) : ICommand<Guid>;
