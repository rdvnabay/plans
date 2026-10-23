using Microsoft.AspNetCore.Mvc;
using PersonalHub.Api.Identity;
using PersonalHub.Application.Modules.Health.Commands.DeleteDailySteps;
using PersonalHub.Application.Modules.Health.Commands.DeleteWeight;
using PersonalHub.Application.Modules.Health.Commands.RecordDailySteps;
using PersonalHub.Application.Modules.Health.Commands.RecordWeight;
using PersonalHub.Application.Modules.Health.Commands.UpdateStepGoal;
using PersonalHub.Application.Modules.Health.Contracts;
using PersonalHub.Application.Modules.Health.Queries.GetHealthSummary;

namespace PersonalHub.Api.Controllers;

[ApiController]
[Route("api/v1/health")]
public sealed class HealthController(ICurrentUser currentUser) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> Get(
        [FromQuery] DateOnly? from,
        [FromQuery] DateOnly? to,
        [FromServices] GetHealthSummaryQueryHandler handler,
        CancellationToken cancellationToken)
    {
        var summary = await handler.HandleAsync(new GetHealthSummaryQuery(currentUser.Id, from, to), cancellationToken);
        return Ok(new { data = summary });
    }

    [HttpPut("settings/step-goal")]
    public async Task<IActionResult> UpdateStepGoal(
        [FromBody] int stepGoal,
        [FromServices] UpdateStepGoalCommandHandler handler,
        CancellationToken cancellationToken)
    {
        var saved = await handler.HandleAsync(new UpdateStepGoalCommand(currentUser.Id, stepGoal), cancellationToken);
        return Ok(new { data = new { stepGoal = saved } });
    }

    [HttpPut("steps")]
    public async Task<IActionResult> UpsertSteps(
        RecordDailyStepsRequest request,
        [FromServices] RecordDailyStepsCommandHandler handler,
        CancellationToken cancellationToken)
    {
        await handler.HandleAsync(new RecordDailyStepsCommand(currentUser.Id, request), cancellationToken);
        return Ok(new { data = new { request.Date, request.Steps } });
    }

    [HttpDelete("steps/{id:guid}")]
    public async Task<IActionResult> DeleteSteps(
        Guid id,
        [FromServices] DeleteDailyStepsCommandHandler handler,
        CancellationToken cancellationToken)
    {
        await handler.HandleAsync(new DeleteDailyStepsCommand(currentUser.Id, id), cancellationToken);
        return NoContent();
    }

    [HttpPost("weights")]
    public async Task<IActionResult> AddWeight(
        RecordWeightRequest request,
        [FromServices] RecordWeightCommandHandler handler,
        CancellationToken cancellationToken)
    {
        var weight = await handler.HandleAsync(new RecordWeightCommand(currentUser.Id, request), cancellationToken);
        return CreatedAtAction(nameof(Get), value: new { data = weight });
    }

    [HttpDelete("weights/{id:guid}")]
    public async Task<IActionResult> DeleteWeight(
        Guid id,
        [FromServices] DeleteWeightCommandHandler handler,
        CancellationToken cancellationToken)
    {
        await handler.HandleAsync(new DeleteWeightCommand(currentUser.Id, id), cancellationToken);
        return NoContent();
    }
}
