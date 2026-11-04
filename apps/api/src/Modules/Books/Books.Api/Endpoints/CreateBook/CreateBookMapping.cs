using PersonalHub.Modules.Books.Application.Commands.CreateBook;
using PersonalHub.Modules.Books.Application.Mapping;

namespace PersonalHub.Modules.Books.Api.Endpoints.CreateBook;

internal static class CreateBookMapping
{
    internal static CreateBookCommand ToCommand(this CreateBookRequest request, string userId) =>
        new(userId, request.Title, request.Author, request.Isbn, request.Category, request.TotalPages, BookStatusMapping.ToDomain((int)request.Status));
}
