using PersonalHub.Application.DTOs;

namespace PersonalHub.Application.Modules.Books.Commands.UpdateBook;

public sealed record UpdateBookCommand(string UserId, Guid BookId, UpdateBookRequest Request);
