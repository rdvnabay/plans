using Microsoft.AspNetCore.Mvc;
using PersonalHub.Application.DTOs;
using PersonalHub.Application.Interfaces;

namespace PersonalHub.Api.Controllers;

[ApiController]
[Route("api/v1/goals")]
public class GoalsController : ControllerBase
{
    private readonly IGoalService _goalService;

    public GoalsController(IGoalService goalService)
    {
        _goalService = goalService;
    }

    [HttpGet]
    public async Task<IActionResult> GetGoals([FromQuery] string userId = "demo_user")
    {
        var result = await _goalService.GetGoalsAsync(userId);
        return Ok(new { data = result });
    }

    [HttpPost]
    public async Task<IActionResult> CreateGoal(
        [FromBody] CreateGoalRequest request,
        [FromQuery] string userId = "demo_user")
    {
        var result = await _goalService.CreateGoalAsync(userId, request);
        return CreatedAtAction(nameof(GetGoal), new { id = result.Id }, new { data = result });
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetGoal(string id, [FromQuery] string userId = "demo_user")
    {
        try
        {
            var result = await _goalService.GetGoalAsync(userId, id);
            return Ok(new { data = result });
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(new { error = ex.Message });
        }
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> UpdateGoal(
        string id,
        [FromBody] UpdateGoalRequest request,
        [FromQuery] string userId = "demo_user")
    {
        try
        {
            var result = await _goalService.UpdateGoalAsync(userId, id, request);
            return Ok(new { data = result });
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(new { error = ex.Message });
        }
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteGoal(string id, [FromQuery] string userId = "demo_user")
    {
        await _goalService.DeleteGoalAsync(userId, id);
        return NoContent();
    }
}
