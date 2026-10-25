using Microsoft.AspNetCore.Mvc;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Budget.Api.Contracts;
using PersonalHub.Modules.Budget.Application.Commands.CreateEntry;
using PersonalHub.Modules.Budget.Application.Commands.DeleteEntry;
using PersonalHub.Modules.Budget.Application.Commands.UpdateEntry;
using PersonalHub.Modules.Budget.Application.Queries.GetEntries;
using PersonalHub.Modules.Budget.Domain.Budget;

namespace PersonalHub.Modules.Budget.Api.Controllers;

[ApiController]
[Route("api/v1/budget/entries")]
public sealed class BudgetController : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetMonth(
        [FromQuery] GetBudgetEntriesRequest request,
        [FromServices] GetBudgetEntriesQueryHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken = default)
    {
        var entries = await handler.HandleAsync(
            new GetBudgetEntriesQuery(currentUser.Id, request.Scope, request.From, request.To), cancellationToken);
        return Ok(new { data = entries });
    }

    [HttpPost]
    public async Task<IActionResult> Create(
        [FromBody] BudgetEntryRequest request,
        [FromServices] CreateBudgetEntryCommandHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken = default)
    {
        var entry = await handler.HandleAsync(new CreateBudgetEntryCommand(
            currentUser.Id, request.Scope, request.Type, request.Amount, request.Category,
            request.Description, request.EntryDate, request.MemberName), cancellationToken);
        return CreatedAtAction(nameof(GetMonth), new { scope = request.Scope, from = request.EntryDate, to = request.EntryDate }, new { data = entry });
    }

    [HttpPut("{id:guid}")]
    public async Task<IActionResult> Update(
        Guid id,
        [FromBody] BudgetEntryRequest request,
        [FromServices] UpdateBudgetEntryCommandHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken = default)
    {
        var entry = await handler.HandleAsync(new UpdateBudgetEntryCommand(
            currentUser.Id, id, request.Scope, request.Type, request.Amount, request.Category,
            request.Description, request.EntryDate, request.MemberName), cancellationToken);
        return Ok(new { data = entry });
    }

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(
        Guid id,
        [FromServices] DeleteBudgetEntryCommandHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken = default)
    {
        await handler.HandleAsync(new DeleteBudgetEntryCommand(currentUser.Id, id), cancellationToken);
        return NoContent();
    }
}
