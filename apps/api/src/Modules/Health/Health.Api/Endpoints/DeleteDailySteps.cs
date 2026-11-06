using PersonalHub.Modules.Health.Application.Commands.DeleteDailySteps;

namespace PersonalHub.Modules.Health.Api.Endpoints;

internal sealed class DeleteDailyStepsEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapDelete("/steps/{id:guid}", HandleAsync);
    }

    private static async Task<IResult> HandleAsync(
        Guid id,
        ICommandHandler<DeleteDailyStepsCommand> handler,
        ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        await handler.HandleAsync(
            new DeleteDailyStepsCommand(currentUser.Id, id),
            cancellationToken);

        return TypedResults.NoContent();
    }
}
