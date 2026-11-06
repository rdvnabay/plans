using PersonalHub.Modules.Health.Application.Commands.DeleteWeight;

namespace PersonalHub.Modules.Health.Api.Endpoints;

internal sealed class DeleteWeightEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapDelete("/weights/{id:guid}", HandleAsync);
    }

    private static async Task<IResult> HandleAsync(
        Guid id,
        ICommandHandler<DeleteWeightCommand> handler,
        ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        await handler.HandleAsync(
            new DeleteWeightCommand(currentUser.Id, id),
            cancellationToken);

        return TypedResults.NoContent();
    }
}
