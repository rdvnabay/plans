using Microsoft.AspNetCore.Mvc;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Goals.Application.Commands.CreateGoal;
using PersonalHub.Modules.Goals.Application.Commands.DeleteGoal;
using PersonalHub.Modules.Goals.Application.Commands.UpdateGoal;
using PersonalHub.Modules.Goals.Application.Contracts;
using PersonalHub.Modules.Goals.Application.Queries.GetGoal;
using PersonalHub.Modules.Goals.Application.Queries.GetGoals;

namespace PersonalHub.Modules.Goals.Api;

[ApiController]
[Route("api/v1/goals")]
public class GoalsController : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetGoals(
        [FromServices] GetGoalsQueryHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken = default)
    {
        var result = await handler.HandleAsync(new GetGoalsQuery(currentUser.Id), cancellationToken);
        return Ok(new { data = result });
    }

    [HttpPost]
    public async Task<IActionResult> CreateGoal(
        [FromBody] CreateGoalRequest request,
        [FromServices] CreateGoalCommandHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken = default)
    {
        var result = await handler.HandleAsync(new CreateGoalCommand(currentUser.Id, request), cancellationToken);
        return CreatedAtAction(nameof(GetGoal), new { id = result.Id }, new { data = result });
    }

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetGoal(
        Guid id,
        [FromServices] GetGoalQueryHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken = default)
    {
        var result = await handler.HandleAsync(new GetGoalQuery(currentUser.Id, id), cancellationToken);
        return Ok(new { data = result });
    }

    [HttpPut("{id:guid}")]
    public async Task<IActionResult> UpdateGoal(
        Guid id,
        [FromBody] UpdateGoalRequest request,
        [FromServices] UpdateGoalCommandHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken = default)
    {
        var result = await handler.HandleAsync(new UpdateGoalCommand(currentUser.Id, id, request), cancellationToken);
        return Ok(new { data = result });
    }

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> DeleteGoal(
        Guid id,
        [FromServices] DeleteGoalCommandHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken = default)
    {
        await handler.HandleAsync(new DeleteGoalCommand(currentUser.Id, id), cancellationToken);
        return NoContent();
    }
}
