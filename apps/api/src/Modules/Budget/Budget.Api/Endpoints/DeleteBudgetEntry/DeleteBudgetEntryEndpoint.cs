using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Budget.Application.Commands.DeleteEntry;

namespace PersonalHub.Modules.Budget.Api.Endpoints.DeleteBudgetEntry;

internal static class DeleteBudgetEntryEndpoint
{
    internal static async Task<IResult> HandleAsync(
        Guid id,
        [FromServices] DeleteBudgetEntryCommandHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        await handler.HandleAsync(new DeleteBudgetEntryCommand(currentUser.Id, id), cancellationToken);
        return Results.NoContent();
    }
}
