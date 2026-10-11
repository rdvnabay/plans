using Microsoft.AspNetCore.Mvc;
using PersonalHub.Application.DTOs;
using PersonalHub.Application.Modules.Goals.Commands.CreateGoal;
using PersonalHub.Application.Modules.Goals.Commands.DeleteGoal;
using PersonalHub.Application.Modules.Goals.Commands.UpdateGoal;
using PersonalHub.Application.Modules.Goals.Queries.GetGoal;
using PersonalHub.Application.Modules.Goals.Queries.GetGoals;

namespace PersonalHub.Api.Controllers;

[ApiController]
[Route("api/v1/goals")]
public class GoalsController : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetGoals(
        [FromServices] GetGoalsQueryHandler handler,
        [FromQuery] string userId = "demo_user",
        CancellationToken cancellationToken = default)
    {
        var result = await handler.HandleAsync(new GetGoalsQuery(userId), cancellationToken);
        return Ok(new { data = result });
    }

    [HttpPost]
    public async Task<IActionResult> CreateGoal(
        [FromBody] CreateGoalRequest request,
        [FromServices] CreateGoalCommandHandler handler,
        [FromQuery] string userId = "demo_user",
        CancellationToken cancellationToken = default)
    {
        var result = await handler.HandleAsync(new CreateGoalCommand(userId, request), cancellationToken);
        return CreatedAtAction(nameof(GetGoal), new { id = result.Id }, new { data = result });
    }

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetGoal(
        Guid id,
        [FromServices] GetGoalQueryHandler handler,
        [FromQuery] string userId = "demo_user",
        CancellationToken cancellationToken = default)
    {
        try
        {
            var result = await handler.HandleAsync(new GetGoalQuery(userId, id), cancellationToken);
            return Ok(new { data = result });
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(new { error = ex.Message });
        }
    }

    [HttpPut("{id:guid}")]
    public async Task<IActionResult> UpdateGoal(
        Guid id,
        [FromBody] UpdateGoalRequest request,
        [FromServices] UpdateGoalCommandHandler handler,
        [FromQuery] string userId = "demo_user",
        CancellationToken cancellationToken = default)
    {
        try
        {
            var result = await handler.HandleAsync(new UpdateGoalCommand(userId, id, request), cancellationToken);
            return Ok(new { data = result });
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(new { error = ex.Message });
        }
    }

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> DeleteGoal(
        Guid id,
        [FromServices] DeleteGoalCommandHandler handler,
        [FromQuery] string userId = "demo_user",
        CancellationToken cancellationToken = default)
    {
        try
        {
            await handler.HandleAsync(new DeleteGoalCommand(userId, id), cancellationToken);
            return NoContent();
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(new { error = ex.Message });
        }
    }
}
