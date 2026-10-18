using Microsoft.AspNetCore.Mvc;
using PersonalHub.Api.Identity;
using PersonalHub.Application.Modules.Budget.Commands.CreateEntry;
using PersonalHub.Application.Modules.Budget.Commands.DeleteEntry;
using PersonalHub.Application.Modules.Budget.Commands.UpdateEntry;
using PersonalHub.Application.Modules.Budget.Contracts;
using PersonalHub.Application.Modules.Budget.Queries.GetEntries;
using PersonalHub.Domain.Budget;

namespace PersonalHub.Api.Controllers;

[ApiController]
[Route("api/v1/budget/entries")]
public sealed class BudgetController : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetMonth(
        [FromQuery] BudgetScope scope,
        [FromQuery] DateOnly from,
        [FromQuery] DateOnly to,
        [FromServices] GetBudgetEntriesQueryHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken = default)
    {
        if (to < from || to.DayNumber - from.DayNumber > 370)
            return BadRequest(new { error = "The date range must be valid and no longer than 12 months." });
        var entries = await handler.HandleAsync(new GetBudgetEntriesQuery(currentUser.Id, scope, from, to), cancellationToken);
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
        return Ok(new { data = entry });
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
