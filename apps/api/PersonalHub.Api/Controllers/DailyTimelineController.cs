using Microsoft.AspNetCore.Mvc;
using PersonalHub.Api.Identity;
using PersonalHub.Application.Modules.DailyTimeline;
using PersonalHub.Application.Modules.DailyTimeline.Commands;
using PersonalHub.Application.Modules.DailyTimeline.Queries;

namespace PersonalHub.Api.Controllers;

[ApiController]
[Route("api/v1/daily-timeline")]
public sealed class DailyTimelineController(
    GetDailyTimelineDayQueryHandler getDay,
    SaveDailyTimelineDayCommandHandler saveDay) : ControllerBase
{
    [HttpGet("{date}")]
    public async Task<IActionResult> Get(
        DateOnly date,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var day = await getDay.HandleAsync(currentUser.Id, date, cancellationToken);
        return Ok(new { data = day });
    }

    [HttpPut("{date}")]
    public async Task<IActionResult> Save(
        DateOnly date,
        [FromBody] SaveDailyTimelineDayRequest request,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var day = await saveDay.HandleAsync(currentUser.Id, date, request, cancellationToken);
        return Ok(new { data = day });
    }
}
