using PersonalHub.Modules.Sports.Application.Commands.DeleteSportSession;

namespace PersonalHub.Modules.Sports.Api.Endpoints;

internal sealed class DeleteSportSessionEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapDelete("/sessions/{id:guid}", HandleAsync);
    }

    private static async Task<IResult> HandleAsync(
        Guid id,
        ICommandHandler<DeleteSportSessionCommand> handler,
        ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        await handler.HandleAsync(
            new DeleteSportSessionCommand(currentUser.Id, id),
            cancellationToken);

        return Results.NoContent();
    }
}
