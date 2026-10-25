using Microsoft.AspNetCore.Mvc;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.RecurringPlans.Api.Contracts;
using PersonalHub.Modules.RecurringPlans.Application.Commands.CreateRecurringPlan;
using PersonalHub.Modules.RecurringPlans.Application.Commands.DeleteRecurringPlanFrom;
using PersonalHub.Modules.RecurringPlans.Application.Commands.UpdateRecurringPlanFrom;
using PersonalHub.Modules.RecurringPlans.Application.Contracts;
using PersonalHub.Modules.RecurringPlans.Application.Inputs;
using PersonalHub.Modules.RecurringPlans.Application.Queries.GetRecurringPlan;
using PersonalHub.Modules.RecurringPlans.Application.Queries.GetRecurringPlans;

namespace PersonalHub.Modules.RecurringPlans.Api;

/// <summary>
/// Haftanın seçili günlerinde günlük plana kendiliğinden eklenen planlar.
/// Düzenleme ve silme <c>from</c> gününden itibaren uygulanır (boşsa bugün); önceki günler korunur.
/// </summary>
[ApiController]
[Route("api/v1/recurring-plans")]
public sealed class RecurringPlansController : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> List(
        [FromServices] GetRecurringPlansQueryHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var plans = await handler.HandleAsync(new GetRecurringPlansQuery(currentUser.Id), cancellationToken);
        return Ok(new { data = plans });
    }

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> Get(
        Guid id,
        [FromServices] GetRecurringPlanQueryHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var plan = await handler.HandleAsync(new GetRecurringPlanQuery(currentUser.Id, id), cancellationToken);
        return Ok(new { data = plan });
    }

    [HttpPost]
    public async Task<IActionResult> Create(
        [FromBody] CreateRecurringPlanRequest request,
        [FromServices] CreateRecurringPlanCommandHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var input = new CreateRecurringPlanInput(
            request.Title, request.Type, request.Weekdays, request.Start, request.End, request.Note,
            request.LinkedBookId, request.LinkedBookTitle, request.SourceRecordId, request.SourceModuleKey,
            request.SourceLabel, request.ExamType, request.TargetUnit, request.TargetValue, request.StartDate,
            request.EndDate, request.ReplaceActivityId, request.Category, request.Id);
        var result = await handler.HandleAsync(new CreateRecurringPlanCommand(currentUser.Id, input), cancellationToken);
        return Created($"/api/v1/recurring-plans/{result.Plan!.Id}", new { data = result });
    }

    [HttpPut("{id:guid}")]
    public async Task<IActionResult> Update(
        Guid id,
        [FromQuery] DateOnly? from,
        [FromBody] UpdateRecurringPlanRequest request,
        [FromServices] UpdateRecurringPlanFromCommandHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var input = new UpdateRecurringPlanInput(
            request.Title, request.Type, request.Weekdays, request.Start, request.End, request.Note,
            request.LinkedBookId, request.LinkedBookTitle, request.SourceRecordId, request.SourceModuleKey,
            request.SourceLabel, request.ExamType, request.TargetUnit, request.TargetValue, request.Category,
            request.NewPlanId, request.EndDate, request.SingleActivityId);
        var result = await handler.HandleAsync(new UpdateRecurringPlanFromCommand(currentUser.Id, id, from, input), cancellationToken);
        return Ok(new { data = result });
    }

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(
        Guid id,
        [FromQuery] DateOnly? from,
        [FromServices] DeleteRecurringPlanFromCommandHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        await handler.HandleAsync(new DeleteRecurringPlanFromCommand(currentUser.Id, id, from), cancellationToken);
        return NoContent();
    }
}
