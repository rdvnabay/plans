using PersonalHub.Modules.StudySessions.Application.Commands.DeleteStudySession;

namespace PersonalHub.Modules.StudySessions.Api.Endpoints;

internal sealed class DeleteStudySessionEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapDelete("/{id:guid}", HandleAsync);
    }

    private static async Task<IResult> HandleAsync(
        Guid id,
        ICommandHandler<DeleteStudySessionCommand> handler,
        ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        await handler.HandleAsync(
            new DeleteStudySessionCommand(currentUser.Id, id),
            cancellationToken);

        return Results.NoContent();
    }
}
