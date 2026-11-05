using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Books.Application.Commands.CreateBook;
using PersonalHub.Modules.Books.Application.Queries.GetBookById;
using DomainBookStatus = PersonalHub.Domain.Books.BookStatus;
using HttpBookStatus = PersonalHub.Modules.Books.Api.Contracts.BookStatus;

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
            ToDomainStatus(request.Status));

        var bookId = await handler.HandleAsync(command, cancellationToken);
        var book = await getBookByIdHandler.HandleAsync(new GetBookByIdQuery(currentUser.Id, bookId), cancellationToken);

        return Results.CreatedAtRoute("GetBookById", new { id = book.Id }, new { data = book });
    }

    private static DomainBookStatus ToDomainStatus(HttpBookStatus status) =>
        status switch
        {
            HttpBookStatus.Planned => DomainBookStatus.Planned,
            HttpBookStatus.Reading => DomainBookStatus.Reading,
            HttpBookStatus.Done => DomainBookStatus.Done,
            HttpBookStatus.Paused => DomainBookStatus.Paused,
            _ => throw new ArgumentOutOfRangeException(nameof(status), status, "Unknown book status.")
        };
}
