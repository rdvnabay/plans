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

    [HttpGet("analytics")]
    public async Task<IActionResult> GetAnalytics(
        [FromQuery] string timeframe = "daily",
        [FromQuery] string userId = "demo_user")
    {
        var analytics = await _sportService.GetAnalyticsAsync(userId, timeframe);
        return Ok(new { data = analytics });
    }

    [HttpGet("calendar")]
    public async Task<IActionResult> GetCalendar(
        [FromQuery] int? year,
        [FromQuery] int? month,
        [FromQuery] string userId = "demo_user")
    {
        var now = DateTime.UtcNow;
        int targetYear = year ?? now.Year;
        int targetMonth = month ?? now.Month;

        if (targetMonth < 1 || targetMonth > 12)
            return BadRequest(new { error = "Ay 1 ile 12 arasında olmalıdır." });

        var calendar = await _sportService.GetCalendarAsync(userId, targetYear, targetMonth);
        return Ok(new { data = calendar });
    }

    [HttpGet("compare")]
    public async Task<IActionResult> ComparePeriods(
        [FromQuery] DateTime startA,
        [FromQuery] DateTime endA,
        [FromQuery] DateTime startB,
        [FromQuery] DateTime endB,
        [FromQuery] string labelA = "Dönem A",
        [FromQuery] string labelB = "Dönem B",
        [FromQuery] string userId = "demo_user")
    {
        var comparison = await _sportService.ComparePeriodsAsync(userId, startA, endA, startB, endB, labelA, labelB);
        return Ok(new { data = comparison });
    }

    [HttpPost("import/huawei")]
    public async Task<IActionResult> ImportHuawei(
        [FromBody] HuaweiSportImportRequest request,
        [FromQuery] string userId = "demo_user")
    {
        if (request?.Activities == null || request.Activities.Count == 0)
            return BadRequest(new { error = "En az 1 antrenman kaydı gönderilmelidir." });

        var imported = await _sportService.ImportHuaweiActivitiesAsync(userId, request);
        return Ok(new { data = imported, count = imported.Count });
    }

    [HttpDelete("sessions/{id:guid}")]
    public async Task<IActionResult> DeleteSession(Guid id)
    {
        await _sportService.DeleteSessionAsync(id);
        return Ok(new { message = "Sport session deleted successfully" });
    }
}
