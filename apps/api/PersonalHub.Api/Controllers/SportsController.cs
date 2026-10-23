using Microsoft.AspNetCore.Mvc;
using PersonalHub.Api.Identity;
using PersonalHub.Api.Observability;
using PersonalHub.Application.Modules.Sports.Commands.DeleteSportSession;
using PersonalHub.Application.Modules.Sports.Commands.PatchSportSession;
using PersonalHub.Application.Modules.Sports.Commands.RecordSportSession;
using PersonalHub.Application.Modules.Sports.Commands.UpdateSportsPreferences;
using PersonalHub.Application.Modules.Sports.Commands.UpdateSportSession;
using PersonalHub.Application.Modules.Sports.Contracts;
using PersonalHub.Application.Modules.Sports.Queries.GetSportsAnalytics;
using PersonalHub.Application.Modules.Sports.Queries.GetSportsCalendar;
using PersonalHub.Application.Modules.Sports.Queries.GetSportsSummary;
using PersonalHub.Application.Modules.Sports.Queries.GetSportsPreferences;
using PersonalHub.Application.Time;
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

    [HttpGet("preferences")]
    public async Task<IActionResult> GetPreferences(
        [FromServices] GetSportsPreferencesQueryHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken = default)
    {
        var result = await handler.HandleAsync(new GetSportsPreferencesQuery(currentUser.Id), cancellationToken);
        return result is null ? Unauthorized() : Ok(new { data = result });
    }

    [HttpPut("preferences")]
    public async Task<IActionResult> UpdatePreferences(
        [FromBody] UpdateSportsPreferencesRequest? request,
        [FromServices] UpdateSportsPreferencesCommandHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken = default)
    {
        if (request is null)
        {
            var problem = new ValidationProblemDetails(new Dictionary<string, string[]>
            {
                ["request"] = ["İstek gövdesi boş olamaz."]
            })
            {
                Status = StatusCodes.Status400BadRequest,
                Title = "İstek doğrulaması başarısız oldu.",
                Type = "https://tools.ietf.org/html/rfc9110#section-15.5.1",
                Instance = Request.Path
            };
            problem.Extensions["traceId"] = RequestTraceId.Get(HttpContext);
            return new ObjectResult(problem)
            {
                StatusCode = StatusCodes.Status400BadRequest,
                ContentTypes = { "application/problem+json" }
            };
        }

        var result = await handler.HandleAsync(new UpdateSportsPreferencesCommand(currentUser.Id, request), cancellationToken);
        return result is null ? Unauthorized() : Ok(new { data = result });
    }

    [HttpPost("sessions")]
    public async Task<IActionResult> RecordSession(
        [FromBody] CreateSportSessionRequest request,
        [FromServices] RecordSportSessionCommandHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken = default)
    {
        var created = await handler.HandleAsync(new RecordSportSessionCommand(currentUser.Id, request), cancellationToken);
        return CreatedAtAction(nameof(GetSummary), value: new { data = created });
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

    [HttpPatch("sessions/{id:guid}")]
    public async Task<IActionResult> PatchSession(
        Guid id,
        [FromBody] PatchSportSessionRequest request,
        [FromServices] PatchSportSessionCommandHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken = default)
    {
        var updated = await handler.HandleAsync(new PatchSportSessionCommand(currentUser.Id, id, request), cancellationToken);
        return Ok(new { data = updated });
    }

    [HttpGet("analytics")]
    public async Task<IActionResult> GetAnalytics(
        [FromServices] GetSportsAnalyticsQueryHandler handler,
        [FromServices] ICurrentUser currentUser,
        [FromQuery] AnalyticsTimeframe timeframe = AnalyticsTimeframe.Daily,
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
        var result = await handler.HandleAsync(new GetSportsCalendarQuery(currentUser.Id, year, month), cancellationToken);
        return Ok(new { data = result });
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
