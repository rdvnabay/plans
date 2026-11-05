using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Routing;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Budget.Application.Commands.CreateEntry;

namespace PersonalHub.Modules.Budget.Api.Endpoints.CreateBudgetEntry;

internal static class CreateBudgetEntryEndpoint
{
    internal static async Task<IResult> HandleAsync(
        [FromBody] CreateBudgetEntryRequest request,
        [FromServices] CreateBudgetEntryCommandHandler handler,
        [FromServices] ICurrentUser currentUser,
        LinkGenerator links,
        HttpContext httpContext,
        CancellationToken cancellationToken)
    {
        var command = new CreateBudgetEntryCommand(
            currentUser.Id,
            (int)request.Scope,
            (int)request.Type,
            request.Amount,
            request.Category,
            request.Description,
            request.EntryDate,
            request.MemberName);

        var entry = await handler.HandleAsync(command, cancellationToken);
        var location = links.GetPathByName(
            httpContext,
            BudgetEndpoints.GetEntriesRouteName,
            new { scope = request.Scope, from = request.EntryDate, to = request.EntryDate });

        return Results.Created(location, new { data = entry });
    }
}
