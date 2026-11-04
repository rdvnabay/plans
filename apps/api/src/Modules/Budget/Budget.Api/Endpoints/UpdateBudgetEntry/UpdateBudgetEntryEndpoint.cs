using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Budget.Application.Commands.UpdateEntry;

namespace PersonalHub.Modules.Budget.Api.Endpoints.UpdateBudgetEntry;

internal static class UpdateBudgetEntryEndpoint
{
    internal static async Task<IResult> HandleAsync(
        Guid id,
        [FromBody] UpdateBudgetEntryRequest request,
        [FromServices] UpdateBudgetEntryCommandHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var command = request.ToCommand(currentUser.Id, id);
        var entry = await handler.HandleAsync(command, cancellationToken);
        return Results.Ok(new { data = entry });
    }
}
