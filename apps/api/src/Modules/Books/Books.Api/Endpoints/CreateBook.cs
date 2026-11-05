using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Books.Application.Commands.CreateBook;
using PersonalHub.Modules.Books.Application.Queries.GetBookById;

namespace PersonalHub.Modules.Books.Api.Endpoints;

internal sealed record CreateBookRequest(string Title, string Author, int TotalPages);

internal sealed class CreateBookEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapPost("", HandleAsync);
    }

    private static async Task<IResult> HandleAsync(
        CreateBookRequest request,
        CreateBookCommandHandler handler,
        GetBookByIdQueryHandler getBookByIdHandler,
        ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var command = new CreateBookCommand(currentUser.Id, request.Title, request.Author, request.TotalPages);
        var bookId = await handler.HandleAsync(command, cancellationToken);
        var book = await getBookByIdHandler.HandleAsync(new GetBookByIdQuery(currentUser.Id, bookId), cancellationToken);

        return TypedResults.CreatedAtRoute(new { data = book }, "GetBookById", new { id = book.Id });
    }
}
