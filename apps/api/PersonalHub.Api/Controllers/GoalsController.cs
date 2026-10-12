using Microsoft.AspNetCore.Mvc;
using PersonalHub.Api.Identity;
using PersonalHub.Application.Modules.Goals.Contracts;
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
