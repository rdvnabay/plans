using PersonalHub.Modules.Books.Application.Commands.DeleteReadingSession;

namespace PersonalHub.Modules.Books.Api.Endpoints;

internal sealed class DeleteReadingSessionEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapDelete("/{id:guid}/sessions/{sessionId:guid}", HandleAsync);
    }

    private static async Task<IResult> HandleAsync(
        Guid id,
        Guid sessionId,
        ICommandHandler<DeleteReadingSessionCommand> handler,
        ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        await handler.HandleAsync(new DeleteReadingSessionCommand(currentUser.Id, id, sessionId), cancellationToken);
        return TypedResults.NoContent();
    }
}
