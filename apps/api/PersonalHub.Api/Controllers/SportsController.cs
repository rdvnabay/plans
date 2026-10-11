using Microsoft.AspNetCore.Mvc;
using PersonalHub.Application.DTOs;
using PersonalHub.Application.Modules.Sports.Commands.DeleteSportSession;
using PersonalHub.Application.Modules.Sports.Commands.ImportHuaweiActivities;
using PersonalHub.Application.Modules.Sports.Commands.RecordSportSession;
using PersonalHub.Application.Modules.Sports.Commands.UpdateSportSession;
using PersonalHub.Application.Modules.Sports.Queries.GetSportsAnalytics;
using PersonalHub.Application.Modules.Sports.Queries.GetSportsCalendar;
using PersonalHub.Application.Modules.Sports.Queries.GetSportsSummary;

namespace PersonalHub.Api.Controllers;

[ApiController]
[Route("api/v1/sports")]
public sealed class SportsController : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetSummary(
        [FromServices] GetSportsSummaryQueryHandler handler,
        [FromQuery] string userId = "demo_user",
        CancellationToken cancellationToken = default)
    {
        var result = await handler.HandleAsync(new GetSportsSummaryQuery(userId), cancellationToken);
        return Ok(new { data = result });
    }

    [HttpPost("sessions")]
    public async Task<IActionResult> RecordSession(
        [FromBody] CreateSportSessionRequest request,
        [FromServices] RecordSportSessionCommandHandler handler,
        [FromQuery] string userId = "demo_user",
        CancellationToken cancellationToken = default)
    {
        var created = await handler.HandleAsync(new RecordSportSessionCommand(userId, request), cancellationToken);
        return Ok(new { data = created });
    }

    [HttpPut("sessions/{id:guid}")]
    public async Task<IActionResult> UpdateSession(
        Guid id,
        [FromBody] UpdateSportSessionRequest request,
        [FromServices] UpdateSportSessionCommandHandler handler,
        [FromQuery] string userId = "demo_user",
        CancellationToken cancellationToken = default)
    {
        try
        {
            var updated = await handler.HandleAsync(new UpdateSportSessionCommand(userId, id, request), cancellationToken);
            return Ok(new { data = updated });
        }
        catch (KeyNotFoundException)
        {
            return NotFound(new { error = $"Sport session not found: {id}" });
        }
    }

    [HttpGet("analytics")]
    public async Task<IActionResult> GetAnalytics(
        [FromServices] GetSportsAnalyticsQueryHandler handler,
        [FromQuery] string timeframe = "daily",
        [FromQuery] string userId = "demo_user",
        CancellationToken cancellationToken = default)
    {
        var result = await handler.HandleAsync(new GetSportsAnalyticsQuery(userId, timeframe), cancellationToken);
        return Ok(new { data = result });
    }

    [HttpGet("calendar")]
    public async Task<IActionResult> GetCalendar(
        [FromServices] GetSportsCalendarQueryHandler handler,
        [FromQuery] int? year,
        [FromQuery] int? month,
        [FromQuery] string userId = "demo_user",
        CancellationToken cancellationToken = default)
    {
        var now = DateTime.UtcNow;
        var targetYear = year ?? now.Year;
        var targetMonth = month ?? now.Month;
        if (targetMonth is < 1 or > 12)
            return BadRequest(new { error = "Ay 1 ile 12 arasında olmalıdır." });

        var result = await handler.HandleAsync(new GetSportsCalendarQuery(userId, targetYear, targetMonth), cancellationToken);
        return Ok(new { data = result });
    }

    [HttpPost("import/huawei")]
    public async Task<IActionResult> ImportHuawei(
        [FromBody] HuaweiSportImportRequest request,
        [FromServices] ImportHuaweiActivitiesCommandHandler handler,
        [FromQuery] string userId = "demo_user",
        CancellationToken cancellationToken = default)
    {
        var imported = await handler.HandleAsync(new ImportHuaweiActivitiesCommand(userId, request), cancellationToken);
        return Ok(new { data = imported, count = imported.Count });
    }

    [HttpDelete("sessions/{id:guid}")]
    public async Task<IActionResult> DeleteSession(
        Guid id,
        [FromServices] DeleteSportSessionCommandHandler handler,
        [FromQuery] string userId = "demo_user",
        CancellationToken cancellationToken = default)
    {
        try
        {
            await handler.HandleAsync(new DeleteSportSessionCommand(userId, id), cancellationToken);
            return NoContent();
        }
        catch (KeyNotFoundException)
        {
            return NotFound(new { error = $"Sport session not found: {id}" });
        }
    }
}
