using Microsoft.AspNetCore.Mvc;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Budget.Api.Contracts;
using PersonalHub.Modules.Budget.Application;
using PersonalHub.Modules.Budget.Application.Contracts;

namespace PersonalHub.Modules.Budget.Api.Controllers;

[ApiController]
[Route("api/v1/budget/entries")]
public sealed class BudgetController : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetMonth(
        [FromQuery] GetBudgetEntriesRequest request,
        [FromServices] IBudgetApplicationService budgetService,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken = default)
    {
        var entries = await budgetService.GetMonthAsync(currentUser.Id, request.Scope, request.From, request.To, cancellationToken);
        return Ok(new { data = entries });
    }

    [HttpPost]
    public async Task<IActionResult> Create(
        [FromBody] BudgetEntryRequest request,
        [FromServices] IBudgetApplicationService budgetService,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken = default)
    {
        var entry = await budgetService.CreateAsync(currentUser.Id, new BudgetEntryData(
            request.Scope, request.Type, request.Amount, request.Category,
            request.Description, request.EntryDate, request.MemberName), cancellationToken);
        return CreatedAtAction(nameof(GetMonth), new { scope = request.Scope, from = request.EntryDate, to = request.EntryDate }, new { data = entry });
    }

    [HttpPut("{id:guid}")]
    public async Task<IActionResult> Update(
        Guid id,
        [FromBody] BudgetEntryRequest request,
        [FromServices] IBudgetApplicationService budgetService,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken = default)
    {
        var entry = await budgetService.UpdateAsync(currentUser.Id, id, new BudgetEntryData(
            request.Scope, request.Type, request.Amount, request.Category,
            request.Description, request.EntryDate, request.MemberName), cancellationToken);
        return Ok(new { data = entry });
    }

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(
        Guid id,
        [FromServices] IBudgetApplicationService budgetService,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken = default)
    {
        await budgetService.DeleteAsync(currentUser.Id, id, cancellationToken);
        return NoContent();
    }
}
