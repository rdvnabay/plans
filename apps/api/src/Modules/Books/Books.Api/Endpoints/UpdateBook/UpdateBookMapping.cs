using PersonalHub.Modules.Books.Application.Commands.UpdateBook;
using PersonalHub.Modules.Books.Application.Mapping;

namespace PersonalHub.Modules.Books.Api.Endpoints.UpdateBook;

internal static class UpdateBookMapping
{
    internal static UpdateBookCommand ToCommand(this UpdateBookRequest request, string userId, Guid bookId) =>
        new(userId, bookId, request.Title, request.Author, request.Isbn, request.Category, request.TotalPages, request.CurrentPage, BookStatusMapping.ToDomain((int)request.Status));
}
