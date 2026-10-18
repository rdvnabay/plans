using Microsoft.AspNetCore.Mvc;
using PersonalHub.Api.Identity;
using PersonalHub.Application.Modules.RecurringPlans;
using PersonalHub.Application.Modules.RecurringPlans.Commands.CreateRecurringPlan;
using PersonalHub.Application.Modules.RecurringPlans.Commands.DeleteRecurringPlanFrom;
using PersonalHub.Application.Modules.RecurringPlans.Commands.UpdateRecurringPlanFrom;
using PersonalHub.Application.Modules.RecurringPlans.Queries.GetRecurringPlan;
using PersonalHub.Application.Modules.RecurringPlans.Queries.GetRecurringPlans;

namespace PersonalHub.Api.Controllers;

/// <summary>
/// Haftanın seçili günlerinde günlük plana kendiliğinden eklenen planlar.
/// Düzenleme ve silme <c>from</c> gününden itibaren uygulanır (boşsa bugün); önceki günler korunur.
/// </summary>
[ApiController]
[Route("api/v1/recurring-plans")]
public sealed class RecurringPlansController(ICurrentUser currentUser) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> List([FromServices] GetRecurringPlansQueryHandler handler, CancellationToken cancellationToken)
    {
        var plans = await handler.HandleAsync(new GetRecurringPlansQuery(currentUser.Id), cancellationToken);
        return Ok(new { data = plans });
    }

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> Get(Guid id, [FromServices] GetRecurringPlanQueryHandler handler, CancellationToken cancellationToken)
    {
        var plan = await handler.HandleAsync(new GetRecurringPlanQuery(currentUser.Id, id), cancellationToken);
        return Ok(new { data = plan });
    }

    [HttpPost]
    public async Task<IActionResult> Create(
        [FromBody] CreateRecurringPlanRequest request,
        [FromServices] CreateRecurringPlanCommandHandler handler,
        CancellationToken cancellationToken)
    {
        var result = await handler.HandleAsync(new CreateRecurringPlanCommand(currentUser.Id, request), cancellationToken);
        return Created($"/api/v1/recurring-plans/{result.Plan!.Id}", new { data = result });
    }

    [HttpPut("{id:guid}")]
    public async Task<IActionResult> Update(
        Guid id,
        [FromQuery] DateOnly? from,
        [FromBody] UpdateRecurringPlanRequest request,
        [FromServices] UpdateRecurringPlanFromCommandHandler handler,
        CancellationToken cancellationToken)
    {
        var result = await handler.HandleAsync(new UpdateRecurringPlanFromCommand(currentUser.Id, id, from, request), cancellationToken);
        return Ok(new { data = result });
    }

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(
        Guid id,
        [FromQuery] DateOnly? from,
        [FromServices] DeleteRecurringPlanFromCommandHandler handler,
        CancellationToken cancellationToken)
    {
        var result = await handler.HandleAsync(new DeleteRecurringPlanFromCommand(currentUser.Id, id, from), cancellationToken);
        return Ok(new { data = result });
    }
}
