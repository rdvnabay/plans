using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Books.Application.Commands.StartNewReadingCycle;
using PersonalHub.Modules.Books.Application.Queries.GetBookById;

namespace PersonalHub.Modules.Books.Api.Endpoints.StartNewReadingCycle;

internal static class StartNewReadingCycleEndpoint
{
    internal static async Task<IResult> HandleAsync(
        Guid id,
        [FromServices] StartNewReadingCycleCommandHandler handler,
        [FromServices] GetBookByIdQueryHandler getBookByIdHandler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var bookId = await handler.HandleAsync(new StartNewReadingCycleCommand(currentUser.Id, id), cancellationToken);
        var book = await getBookByIdHandler.HandleAsync(new GetBookByIdQuery(currentUser.Id, bookId), cancellationToken);

        return Results.CreatedAtRoute("GetBookById", new { id = book.Id }, new { data = book });
    }
}
