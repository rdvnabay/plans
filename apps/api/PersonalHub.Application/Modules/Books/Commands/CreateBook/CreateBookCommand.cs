using PersonalHub.Application.DTOs;

namespace PersonalHub.Application.Modules.Books.Commands.CreateBook;

public sealed record CreateBookCommand(string UserId, CreateBookRequest Request);
