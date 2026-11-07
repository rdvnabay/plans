using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Budget.Application.Commands.DeleteEntry;

namespace PersonalHub.Modules.Budget.Api.Endpoints;

internal sealed class DeleteBudgetEntryEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapDelete("/{id:guid}", HandleAsync);
    }

    private static async Task<IResult> HandleAsync(
        Guid id,
        ICommandHandler<DeleteBudgetEntryCommand> handler,
        ICurrentUser currentUser,
        CancellationToken cancellationToken
    )
    {
        await handler.HandleAsync(
            new DeleteBudgetEntryCommand(currentUser.Id, id),
            cancellationToken
        );
        return TypedResults.NoContent();
    }
}
