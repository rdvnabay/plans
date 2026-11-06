using PersonalHub.Modules.Islam.Application.Commands.DeleteIslamNote;

namespace PersonalHub.Modules.Islam.Api.Endpoints;

internal sealed class DeleteIslamNoteEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapDelete("/notes/{noteId:guid}", HandleAsync);
    }

    private static async Task<IResult> HandleAsync(
        Guid noteId,
        ICommandHandler<DeleteIslamNoteCommand> handler,
        ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        await handler.HandleAsync(new DeleteIslamNoteCommand(currentUser.Id, noteId), cancellationToken);
        return TypedResults.NoContent();
    }
}
