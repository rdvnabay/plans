using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Books.Application.Commands.CreateBook;
using PersonalHub.Modules.Books.Application.Queries.GetBookById;

namespace PersonalHub.Modules.Books.Api.Endpoints.CreateBook;

internal static class CreateBookEndpoint
{
    internal static async Task<IResult> HandleAsync(
        [FromBody] CreateBookRequest request,
        [FromServices] CreateBookCommandHandler handler,
        [FromServices] GetBookByIdQueryHandler getBookByIdHandler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var command = new CreateBookCommand(
            currentUser.Id,
            request.Title,
            request.Author,
            request.Isbn,
            request.Category,
            request.TotalPages,
            (int)request.Status);

        var bookId = await handler.HandleAsync(command, cancellationToken);
        var book = await getBookByIdHandler.HandleAsync(new GetBookByIdQuery(currentUser.Id, bookId), cancellationToken);

        return Results.CreatedAtRoute("GetBookById", new { id = book.Id }, new { data = book });
    }
}
