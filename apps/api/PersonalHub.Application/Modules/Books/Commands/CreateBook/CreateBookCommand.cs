using PersonalHub.Application.Modules.Books.Contracts;

namespace PersonalHub.Application.Modules.Books.Commands.CreateBook;

public sealed record CreateBookCommand(string UserId, CreateBookRequest Request);
