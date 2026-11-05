using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Books.Application.Commands.RecordReadingSession;
using PersonalHub.Modules.Books.Application.Queries.GetBookById;

namespace PersonalHub.Modules.Books.Api.Endpoints.RecordReadingSession;

internal static class RecordReadingSessionEndpoint
{
    internal static async Task<IResult> HandleAsync(
        Guid id,
        [FromBody] RecordReadingSessionRequest request,
        [FromServices] RecordReadingSessionCommandHandler handler,
        [FromServices] GetBookByIdQueryHandler getBookByIdHandler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        // DurationMinutes is validated by the HTTP contract; the command derives duration from the reading record.
        var command = new RecordReadingSessionCommand(
            currentUser.Id,
            id,
            request.StartPage,
            request.EndPage,
            request.NewCurrentPage,
            request.Notes,
            request.SessionDate,
            request.PlanBlockId);

        var bookId = await handler.HandleAsync(command, cancellationToken);
        var book = await getBookByIdHandler.HandleAsync(new GetBookByIdQuery(currentUser.Id, bookId), cancellationToken);

        return Results.CreatedAtRoute("GetBookById", new { id = book.Id }, new { data = book });
    }
}
