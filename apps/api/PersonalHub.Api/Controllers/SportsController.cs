using Microsoft.AspNetCore.Mvc;
using PersonalHub.Api.Identity;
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
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken = default)
    {
        var result = await handler.HandleAsync(new GetSportsSummaryQuery(currentUser.Id), cancellationToken);
        return Ok(new { data = result });
    }

    [HttpPost("sessions")]
    public async Task<IActionResult> RecordSession(
        [FromBody] CreateSportSessionRequest request,
        [FromServices] RecordSportSessionCommandHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken = default)
    {
        var created = await handler.HandleAsync(new RecordSportSessionCommand(currentUser.Id, request), cancellationToken);
        return Ok(new { data = created });
    }

    [HttpPut("sessions/{id:guid}")]
    public async Task<IActionResult> UpdateSession(
        Guid id,
        [FromBody] UpdateSportSessionRequest request,
        [FromServices] UpdateSportSessionCommandHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken = default)
    {
        var updated = await handler.HandleAsync(new UpdateSportSessionCommand(currentUser.Id, id, request), cancellationToken);
        return Ok(new { data = updated });
    }

    [HttpGet("analytics")]
    public async Task<IActionResult> GetAnalytics(
        [FromServices] GetSportsAnalyticsQueryHandler handler,
        [FromServices] ICurrentUser currentUser,
        [FromQuery] string timeframe = "daily",
        CancellationToken cancellationToken = default)
    {
        var result = await handler.HandleAsync(new GetSportsAnalyticsQuery(currentUser.Id, timeframe), cancellationToken);
        return Ok(new { data = result });
    }

    [HttpGet("calendar")]
    public async Task<IActionResult> GetCalendar(
        [FromServices] GetSportsCalendarQueryHandler handler,
        [FromServices] ICurrentUser currentUser,
        [FromQuery] int? year,
        [FromQuery] int? month,
        CancellationToken cancellationToken = default)
    {
        var now = DateTime.UtcNow;
        var targetYear = year ?? now.Year;
        var targetMonth = month ?? now.Month;
        if (targetMonth is < 1 or > 12)
            throw new ArgumentOutOfRangeException(nameof(month), "Ay 1 ile 12 arasında olmalıdır.");

        var result = await handler.HandleAsync(new GetSportsCalendarQuery(currentUser.Id, targetYear, targetMonth), cancellationToken);
        return Ok(new { data = result });
    }

    [HttpPost("import/huawei")]
    public async Task<IActionResult> ImportHuawei(
        [FromBody] HuaweiSportImportRequest request,
        [FromServices] ImportHuaweiActivitiesCommandHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken = default)
    {
        var imported = await handler.HandleAsync(new ImportHuaweiActivitiesCommand(currentUser.Id, request), cancellationToken);
        return Ok(new { data = imported, count = imported.Count });
    }

    [HttpDelete("sessions/{id:guid}")]
    public async Task<IActionResult> DeleteSession(
        Guid id,
        [FromServices] DeleteSportSessionCommandHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken = default)
    {
        await handler.HandleAsync(new DeleteSportSessionCommand(currentUser.Id, id), cancellationToken);
        return NoContent();
    }
}
