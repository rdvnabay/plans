using Microsoft.AspNetCore.Mvc;
using PersonalHub.Application.DTOs;
using PersonalHub.Application.Interfaces;

namespace PersonalHub.Api.Controllers;

[ApiController]
[Route("api/v1/sports")]
public class SportsController : ControllerBase
{
    private readonly ISportService _sportService;

    public SportsController(ISportService sportService)
    {
        _sportService = sportService;
    }

    [HttpGet]
    public async Task<IActionResult> GetSummary([FromQuery] string userId = "demo_user")
    {
        var summary = await _sportService.GetSummaryAsync(userId);
        return Ok(new { data = summary });
    }

    [HttpPost("sessions")]
    public async Task<IActionResult> RecordSession([FromBody] CreateSportSessionRequest request, [FromQuery] string userId = "demo_user")
    {
        if (string.IsNullOrWhiteSpace(request.Branch))
            return BadRequest(new { error = "Branch is required." });

        if (request.DurationMinutes <= 0)
            return BadRequest(new { error = "Duration must be greater than zero." });

        var created = await _sportService.RecordSessionAsync(userId, request);
        return Ok(new { data = created });
    }

    [HttpDelete("sessions/{id:guid}")]
    public async Task<IActionResult> DeleteSession(Guid id)
    {
        await _sportService.DeleteSessionAsync(id);
        return Ok(new { message = "Sport session deleted successfully" });
    }
}
