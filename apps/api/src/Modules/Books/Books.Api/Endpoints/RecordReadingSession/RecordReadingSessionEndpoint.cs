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
        var bookId = await handler.HandleAsync(request.ToCommand(currentUser.Id, id), cancellationToken);
        var book = await getBookByIdHandler.HandleAsync(new GetBookByIdQuery(currentUser.Id, bookId), cancellationToken);

        return Results.CreatedAtRoute("GetBookById", new { id = book.Id }, new { data = book });
    }
}
