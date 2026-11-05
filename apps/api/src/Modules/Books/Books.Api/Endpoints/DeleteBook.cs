using PersonalHub.Modules.Books.Application.Commands.DeleteBook;

namespace PersonalHub.Modules.Books.Api.Endpoints;

internal sealed class DeleteBookEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapDelete("/{id:guid}", HandleAsync);
    }

    private static async Task<IResult> HandleAsync(
        Guid id,
        ICommandHandler<DeleteBookCommand> handler,
        ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        await handler.HandleAsync(new DeleteBookCommand(currentUser.Id, id), cancellationToken);
        return TypedResults.NoContent();
    }
}
