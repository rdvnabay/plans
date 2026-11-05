using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Books.Application.Commands.AddBookNote;

namespace PersonalHub.Modules.Books.Api.Endpoints.AddBookNote;

internal static class AddBookNoteEndpoint
{
    internal static async Task<IResult> HandleAsync(
        Guid id,
        [FromBody] AddBookNoteRequest request,
        [FromServices] AddBookNoteCommandHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var command = new AddBookNoteCommand(
            currentUser.Id,
            id,
            request.Content,
            request.PageNumber);

        var note = await handler.HandleAsync(command, cancellationToken);
        return Results.CreatedAtRoute("GetBookById", new { id }, new { data = note });
    }
}
