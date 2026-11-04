using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Books.Application.Commands.DeleteBook;

namespace PersonalHub.Modules.Books.Api.Endpoints.DeleteBook;

internal static class DeleteBookEndpoint
{
    internal static async Task<IResult> HandleAsync(
        Guid id,
        [FromServices] DeleteBookCommandHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        await handler.HandleAsync(new DeleteBookCommand(currentUser.Id, id), cancellationToken);
        return Results.NoContent();
    }
}
