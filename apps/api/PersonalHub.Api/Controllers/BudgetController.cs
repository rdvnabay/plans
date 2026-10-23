using Microsoft.AspNetCore.Mvc;
using PersonalHub.Api.Identity;
using PersonalHub.Application.Modules.Budget.Commands.CreateEntry;
using PersonalHub.Application.Modules.Budget.Commands.DeleteEntry;
using PersonalHub.Application.Modules.Budget.Commands.UpdateEntry;
using PersonalHub.Application.Modules.Budget.Contracts;
using PersonalHub.Application.Modules.Budget.Queries.GetEntries;

namespace PersonalHub.Api.Controllers;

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
        var entry = await handler.HandleAsync(new CreateBudgetEntryCommand(currentUser.Id, request), cancellationToken);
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
        var entry = await handler.HandleAsync(new UpdateBudgetEntryCommand(currentUser.Id, id, request), cancellationToken);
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
