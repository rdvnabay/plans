using System.Diagnostics;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.DependencyInjection;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Sports.Api.Contracts;
using PersonalHub.Modules.Sports.Application.Commands.DeleteSportSession;
using PersonalHub.Modules.Sports.Application.Commands.PatchSportSession;
using PersonalHub.Modules.Sports.Application.Commands.RecordSportSession;
using PersonalHub.Modules.Sports.Application.Commands.UpdateSportSession;
using PersonalHub.Modules.Sports.Application.Commands.UpdateSportsPreferences;
using PersonalHub.Modules.Sports.Application.Queries.GetSportsAnalytics;
using PersonalHub.Modules.Sports.Application.Queries.GetSportsCalendar;
using PersonalHub.Modules.Sports.Application.Queries.GetSportsPreferences;
using PersonalHub.Modules.Sports.Application.Queries.GetSportsSummary;

namespace PersonalHub.Modules.Sports.Api;

[ApiController]
[Route("api/v1/sports")]
public sealed class SportsController : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetSummary(

        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken = default)
    {
        var handler = HttpContext.RequestServices.GetRequiredService<GetSportsSummaryQueryHandler>();
        var result = await handler.HandleAsync(new GetSportsSummaryQuery(currentUser.Id), cancellationToken);
        return Ok(new { data = result });
    }

    [HttpGet("preferences")]
    public async Task<IActionResult> GetPreferences(

        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken = default)
    {
        var handler = HttpContext.RequestServices.GetRequiredService<GetSportsPreferencesQueryHandler>();
        var result = await handler.HandleAsync(new GetSportsPreferencesQuery(currentUser.Id), cancellationToken);
        return result is null ? Unauthorized() : Ok(new { data = result });
    }

    [HttpPut("preferences")]
    public async Task<IActionResult> UpdatePreferences(
        [FromBody] UpdateSportsPreferencesRequest? request,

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
            problem.Extensions["traceId"] = Activity.Current?.TraceId.ToString() ?? HttpContext.TraceIdentifier;
            return new ObjectResult(problem)
            {
                StatusCode = StatusCodes.Status400BadRequest,
                ContentTypes = { "application/problem+json" }
            };
        }

        var handler = HttpContext.RequestServices.GetRequiredService<UpdateSportsPreferencesCommandHandler>();
        var result = await handler.HandleAsync(new UpdateSportsPreferencesCommand(currentUser.Id, request.WeeklyMinutesGoal, request.Plans.Select(plan => new SportsPlanPreference(plan.Id, plan.Branch, plan.Weekdays, plan.Minutes)).ToArray()), cancellationToken);
        return result is null ? Unauthorized() : Ok(new { data = result });
    }

    [HttpPost("sessions")]
    public async Task<IActionResult> RecordSession(
        [FromBody] CreateSportSessionRequest request,

        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken = default)
    {
        var handler = HttpContext.RequestServices.GetRequiredService<RecordSportSessionCommandHandler>();
        var created = await handler.HandleAsync(new RecordSportSessionCommand(currentUser.Id, request.Branch, request.DurationMinutes, request.DistanceKm, request.CaloriesBurned, request.Notes, request.SessionDate, request.PlanBlockId), cancellationToken);
        return CreatedAtAction(nameof(GetSummary), value: new { data = created });
    }

    [HttpPut("sessions/{id:guid}")]
    public async Task<IActionResult> UpdateSession(
        Guid id,
        [FromBody] UpdateSportSessionRequest request,

        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken = default)
    {
        var handler = HttpContext.RequestServices.GetRequiredService<UpdateSportSessionCommandHandler>();
        var updated = await handler.HandleAsync(new UpdateSportSessionCommand(currentUser.Id, id, request.Branch, request.DurationMinutes, request.DistanceKm, request.CaloriesBurned, request.Notes, request.SessionDate), cancellationToken);
        return Ok(new { data = updated });
    }

    [HttpPatch("sessions/{id:guid}")]
    public async Task<IActionResult> PatchSession(
        Guid id,
        [FromBody] PatchSportSessionRequest request,

        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken = default)
    {
        var handler = HttpContext.RequestServices.GetRequiredService<PatchSportSessionCommandHandler>();
        var updated = await handler.HandleAsync(new PatchSportSessionCommand(currentUser.Id, id, request.Branch, request.BranchSpecified, request.DurationMinutes, request.DurationMinutesSpecified, request.DistanceKm, request.DistanceKmSpecified, request.CaloriesBurned, request.CaloriesBurnedSpecified, request.Notes, request.NotesSpecified, request.SessionDate, request.SessionDateSpecified), cancellationToken);
        return Ok(new { data = updated });
    }

    [HttpGet("analytics")]
    public async Task<IActionResult> GetAnalytics(

        [FromServices] ICurrentUser currentUser,
        [FromQuery] AnalyticsTimeframe timeframe = AnalyticsTimeframe.Daily,
        CancellationToken cancellationToken = default)
    {
        var handler = HttpContext.RequestServices.GetRequiredService<GetSportsAnalyticsQueryHandler>();
        var result = await handler.HandleAsync(new GetSportsAnalyticsQuery(currentUser.Id, timeframe), cancellationToken);
        return Ok(new { data = result });
    }

    [HttpGet("calendar")]
    public async Task<IActionResult> GetCalendar(

        [FromServices] ICurrentUser currentUser,
        [FromQuery] int? year,
        [FromQuery] int? month,
        CancellationToken cancellationToken = default)
    {
        var handler = HttpContext.RequestServices.GetRequiredService<GetSportsCalendarQueryHandler>();
        var result = await handler.HandleAsync(new GetSportsCalendarQuery(currentUser.Id, year, month), cancellationToken);
        return Ok(new { data = result });
    }

    [HttpDelete("sessions/{id:guid}")]
    public async Task<IActionResult> DeleteSession(
        Guid id,

        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken = default)
    {
        await HttpContext.RequestServices.GetRequiredService<DeleteSportSessionCommandHandler>().HandleAsync(new DeleteSportSessionCommand(currentUser.Id, id), cancellationToken);
        return NoContent();
    }
}
