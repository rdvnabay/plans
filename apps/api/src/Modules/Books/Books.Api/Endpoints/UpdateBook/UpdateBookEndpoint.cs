using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Books.Application.Commands.UpdateBook;
using PersonalHub.Modules.Books.Application.Queries.GetBookById;

namespace PersonalHub.Modules.Books.Api.Endpoints.UpdateBook;

internal static class UpdateBookEndpoint
{
    internal static async Task<IResult> HandleAsync(
        Guid id,
        [FromBody] UpdateBookRequest request,
        [FromServices] UpdateBookCommandHandler handler,
        [FromServices] GetBookByIdQueryHandler getBookByIdHandler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var bookId = await handler.HandleAsync(request.ToCommand(currentUser.Id, id), cancellationToken);
        var book = await getBookByIdHandler.HandleAsync(new GetBookByIdQuery(currentUser.Id, bookId), cancellationToken);

        return Results.Ok(new { data = book });
    }
}
