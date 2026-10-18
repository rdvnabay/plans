using Microsoft.AspNetCore.Mvc;
using PersonalHub.Api.Identity;
using PersonalHub.Application.Modules.RecurringPlans;

namespace PersonalHub.Api.Controllers;

/// <summary>
/// Haftanın seçili günlerinde günlük plana kendiliğinden eklenen planlar.
/// Düzenleme ve silme <c>from</c> gününden itibaren uygulanır (boşsa bugün); önceki günler korunur.
/// </summary>
[ApiController]
[Route("api/v1/recurring-plans")]
public sealed class RecurringPlansController(RecurringPlanCommandHandler handler) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> List([FromServices] ICurrentUser currentUser, CancellationToken cancellationToken)
    {
        var plans = await handler.ListAsync(currentUser.Id, cancellationToken);
        return Ok(new { data = plans });
    }

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> Get(Guid id, [FromServices] ICurrentUser currentUser, CancellationToken cancellationToken)
    {
        var plan = await handler.GetAsync(currentUser.Id, id, cancellationToken);
        return Ok(new { data = plan });
    }

    [HttpPost]
    public async Task<IActionResult> Create(
        [FromBody] CreateRecurringPlanRequest request,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var result = await handler.CreateAsync(currentUser.Id, request, cancellationToken);
        return Created($"/api/v1/recurring-plans/{result.Plan!.Id}", new { data = result });
    }

    [HttpPut("{id:guid}")]
    public async Task<IActionResult> Update(
        Guid id,
        [FromQuery] DateOnly? from,
        [FromBody] UpdateRecurringPlanRequest request,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var result = await handler.UpdateFromAsync(currentUser.Id, id, from, request, cancellationToken);
        return Ok(new { data = result });
    }

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(
        Guid id,
        [FromQuery] DateOnly? from,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var result = await handler.DeleteFromAsync(currentUser.Id, id, from, cancellationToken);
        return Ok(new { data = result });
    }
}
