using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Books.Application.Commands.StartNewReadingCycle;
using PersonalHub.Modules.Books.Application.Queries.GetBookById;

namespace PersonalHub.Modules.Books.Api.Endpoints;

internal sealed class StartNewReadingCycleEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapPost("/{id:guid}/reading-cycles", HandleAsync);
    }

    private static async Task<IResult> HandleAsync(
        Guid id,
        StartNewReadingCycleCommandHandler handler,
        GetBookByIdQueryHandler getBookByIdHandler,
        ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var bookId = await handler.HandleAsync(new StartNewReadingCycleCommand(currentUser.Id, id), cancellationToken);
        var book = await getBookByIdHandler.HandleAsync(new GetBookByIdQuery(currentUser.Id, bookId), cancellationToken);
        return TypedResults.CreatedAtRoute(new { data = book }, "GetBookById", new { id = book.Id });
    }
}
