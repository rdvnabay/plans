using PersonalHub.Modules.Goals.Application.Commands.DeleteGoal;

namespace PersonalHub.Modules.Goals.Api.Endpoints;

internal sealed class DeleteGoalEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app) => app.MapDelete("/{id:guid}", HandleAsync);

    private static async Task<IResult> HandleAsync(
        Guid id,
        ICommandHandler<DeleteGoalCommand> handler,
        ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        await handler.HandleAsync(new DeleteGoalCommand(currentUser.Id, id), cancellationToken);
        return TypedResults.NoContent();
    }
}
