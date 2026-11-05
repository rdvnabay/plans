using PersonalHub.Modules.Books.Api.Contracts;
using PersonalHub.Modules.Books.Application.Commands.UpdateBook;

namespace PersonalHub.Modules.Books.Api.Endpoints;

internal sealed record UpdateBookRequest(string Title, string Author, int TotalPages, int CurrentPage, BookStatus Status);

internal sealed class UpdateBookEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapPut("/{id:guid}", HandleAsync);
    }

    private static async Task<IResult> HandleAsync(
        Guid id,
        UpdateBookRequest request,
        ICommandHandler<UpdateBookCommand, Guid> handler,
        IQueryHandler<GetBookByIdQuery, BookDetailDto> getBookByIdHandler,
        ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var command = new UpdateBookCommand(
            currentUser.Id,
            id,
            request.Title,
            request.Author,
            request.TotalPages,
            request.CurrentPage,
            (int)request.Status);
        var bookId = await handler.HandleAsync(command, cancellationToken);
        var book = await getBookByIdHandler.HandleAsync(new GetBookByIdQuery(currentUser.Id, bookId), cancellationToken);
        return TypedResults.Ok(new { data = book });
    }
}
