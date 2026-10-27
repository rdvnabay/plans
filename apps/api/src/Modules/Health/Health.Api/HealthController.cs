using Microsoft.AspNetCore.Mvc;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Health.Api.Contracts;
using PersonalHub.Modules.Health.Application.Commands.DeleteDailySteps;
using PersonalHub.Modules.Health.Application.Commands.DeleteWeight;
using PersonalHub.Modules.Health.Application.Commands.RecordDailySteps;
using PersonalHub.Modules.Health.Application.Commands.RecordWeight;
using PersonalHub.Modules.Health.Application.Commands.UpdateStepGoal;
using PersonalHub.Modules.Health.Application.Queries.GetHealthSummary;

namespace PersonalHub.Modules.Health.Api;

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
        await handler.HandleAsync(
            new RecordDailyStepsCommand(currentUser.Id, request.Date, request.Steps),
            cancellationToken);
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
        var weight = await handler.HandleAsync(
            new RecordWeightCommand(currentUser.Id, request.MeasuredAt, request.WeightKg, request.Note),
            cancellationToken);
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
