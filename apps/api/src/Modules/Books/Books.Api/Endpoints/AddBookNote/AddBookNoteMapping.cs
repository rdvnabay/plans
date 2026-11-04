using PersonalHub.Modules.Books.Application.Commands.AddBookNote;

namespace PersonalHub.Modules.Books.Api.Endpoints.AddBookNote;

internal static class AddBookNoteMapping
{
    internal static AddBookNoteCommand ToCommand(this AddBookNoteRequest request, string userId, Guid bookId) =>
        new(userId, bookId, request.Content, request.PageNumber);
}
