using Microsoft.AspNetCore.Mvc;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.DailyTimeline.Application.Commands.SaveDailyTimelineActivity;
using PersonalHub.Modules.DailyTimeline.Application.Commands.SaveDailyTimelineDay;
using PersonalHub.Modules.DailyTimeline.Application.Contracts;
using PersonalHub.Modules.DailyTimeline.Application.Queries.GetDailyTimelineDay;
using PersonalHub.Modules.DailyTimeline.Contracts;

namespace PersonalHub.Modules.DailyTimeline.Api;

[ApiController]
[Route("api/v1/daily-timeline")]
public sealed class DailyTimelineController : ControllerBase
{
    /// <summary>Günün planı; o gün geçerli tekrarlayan planlar <c>isRecurringInstance</c> ile birlikte gelir.</summary>
    [HttpGet("{date}")]
    public async Task<IActionResult> Get(
        DateOnly date,
        [FromServices] GetDailyTimelineDayQueryHandler getDay,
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
        [FromServices] SaveDailyTimelineDayCommandHandler saveDay,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var day = await saveDay.HandleAsync(currentUser.Id, date, request, cancellationToken);
        return Ok(new { data = day });
    }

    /// <summary>Güne tek plan ekler; gün kaydı yoksa oluşturulur.</summary>
    [HttpPost("{date}/activities")]
    public async Task<IActionResult> AddActivity(
        DateOnly date,
        [FromBody] SaveDailyTimelineActivityRequest request,
        [FromServices] DailyTimelineActivityCommandHandler activities,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var (activityId, day) = await activities.AddAsync(currentUser.Id, date, request, cancellationToken);
        return Created($"/api/v1/daily-timeline/{date:yyyy-MM-dd}", new { data = new { activityId, day } });
    }

    /// <summary>Tek planı düzenler (ör. tamamlar). Tekrar örneği ise o gün için kalıcılaşır.</summary>
    [HttpPut("{date}/activities/{activityId:guid}")]
    public async Task<IActionResult> UpdateActivity(
        DateOnly date,
        Guid activityId,
        [FromBody] SaveDailyTimelineActivityRequest request,
        [FromServices] DailyTimelineActivityCommandHandler activities,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var day = await activities.UpdateAsync(currentUser.Id, date, activityId, request, cancellationToken);
        return Ok(new { data = day });
    }

    /// <summary>Tek planı siler. Tekrar örneği ise yalnızca o günden kaldırılır; tekrar sürer.</summary>
    [HttpDelete("{date}/activities/{activityId:guid}")]
    public async Task<IActionResult> DeleteActivity(
        DateOnly date,
        Guid activityId,
        [FromServices] DailyTimelineActivityCommandHandler activities,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        await activities.DeleteAsync(currentUser.Id, date, activityId, cancellationToken);
        return NoContent();
    }
}
