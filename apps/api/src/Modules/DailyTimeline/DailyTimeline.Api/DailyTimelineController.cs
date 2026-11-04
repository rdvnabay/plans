using FluentValidation;
using Microsoft.AspNetCore.Mvc;
using PersonalHub.BuildingBlocks.Application;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.DailyTimeline.Application.Commands.SaveDailyTimelineActivity;
using PersonalHub.Modules.DailyTimeline.Application.Commands.SaveDailyTimelineDay;
using PersonalHub.Modules.DailyTimeline.Application.Contracts;
using PersonalHub.Modules.DailyTimeline.Application.Queries.GetDailyTimelineDay;

namespace PersonalHub.Modules.DailyTimeline.Api;

[ApiController]
[Route("api/v1/daily-timeline")]
public sealed class DailyTimelineController : ControllerBase
{
    /// <summary>Günün planı; o gün geçerli tekrarlayan planlar <c>isRecurringInstance</c> ile birlikte gelir.</summary>
    [HttpGet("{date}")]
    public async Task<IActionResult> Get(
        DateOnly date,
        [FromServices] IQueryHandler<GetDailyTimelineDayQuery, GetDailyTimelineDayResponse> getDay,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var query = new GetDailyTimelineDayQuery(currentUser.RequireUserId(), date);
        var response = await getDay.HandleAsync(query, cancellationToken);

        return Ok(new { data = response.Day });
    }

    [HttpPut("{date}")]
    public async Task<IActionResult> Save(
        DateOnly date,
        [FromBody] SaveDailyTimelineDayRequest request,
        [FromServices] IValidator<SaveDailyTimelineDayRequest> requestValidator,
        [FromServices] ICommandHandler<SaveDailyTimelineDayCommand> saveDay,
        [FromServices] IQueryHandler<GetDailyTimelineDayQuery, GetDailyTimelineDayResponse> getDay,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        await requestValidator.ValidateAndThrowAsync(request, cancellationToken);

        var userId = currentUser.RequireUserId();
        var command = DailyTimelineCommandMapper.ToCommand(userId, date, request);

        await saveDay.HandleAsync(command, cancellationToken);

        var response = await getDay.HandleAsync(
            new GetDailyTimelineDayQuery(userId, date),
            cancellationToken);

        return Ok(new { data = response.Day });
    }

    /// <summary>Güne tek plan ekler; gün kaydı yoksa oluşturulur.</summary>
    [HttpPost("{date}/activities")]
    public async Task<IActionResult> AddActivity(
        DateOnly date,
        [FromBody] SaveDailyTimelineActivityRequest request,
        [FromServices] IValidator<SaveDailyTimelineActivityRequest> requestValidator,
        [FromServices] ICommandHandler<AddDailyTimelineActivityCommand, Guid> addActivity,
        [FromServices] IQueryHandler<GetDailyTimelineDayQuery, GetDailyTimelineDayResponse> getDay,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        await requestValidator.ValidateAndThrowAsync(request, cancellationToken);

        var userId = currentUser.RequireUserId();
        var activityId = await addActivity.HandleAsync(
            DailyTimelineCommandMapper.ToAddCommand(userId, date, request),
            cancellationToken);

        var response = await getDay.HandleAsync(
            new GetDailyTimelineDayQuery(userId, date),
            cancellationToken);

        return Created(
            $"/api/v1/daily-timeline/{date:yyyy-MM-dd}",
            new { data = new { activityId, day = response.Day } });
    }

    /// <summary>Tek planı düzenler (ör. tamamlar). Tekrar örneği ise o gün için kalıcılaşır.</summary>
    [HttpPut("{date}/activities/{activityId:guid}")]
    public async Task<IActionResult> UpdateActivity(
        DateOnly date,
        Guid activityId,
        [FromBody] SaveDailyTimelineActivityRequest request,
        [FromServices] IValidator<SaveDailyTimelineActivityRequest> requestValidator,
        [FromServices] ICommandHandler<UpdateDailyTimelineActivityCommand> updateActivity,
        [FromServices] IQueryHandler<GetDailyTimelineDayQuery, GetDailyTimelineDayResponse> getDay,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        await requestValidator.ValidateAndThrowAsync(request, cancellationToken);

        var userId = currentUser.RequireUserId();
        await updateActivity.HandleAsync(
            DailyTimelineCommandMapper.ToUpdateCommand(userId, date, activityId, request),
            cancellationToken);

        var response = await getDay.HandleAsync(
            new GetDailyTimelineDayQuery(userId, date),
            cancellationToken);

        return Ok(new { data = response.Day });
    }

    /// <summary>Tek planı siler. Tekrar örneği ise yalnızca o günden kaldırılır; tekrar sürer.</summary>
    [HttpDelete("{date}/activities/{activityId:guid}")]
    public async Task<IActionResult> DeleteActivity(
        DateOnly date,
        Guid activityId,
        [FromServices] ICommandHandler<DeleteDailyTimelineActivityCommand> deleteActivity,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var command = new DeleteDailyTimelineActivityCommand(
            currentUser.RequireUserId(),
            date,
            activityId);

        await deleteActivity.HandleAsync(command, cancellationToken);

        return NoContent();
    }
}
