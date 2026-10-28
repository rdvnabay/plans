using Microsoft.AspNetCore.Mvc;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Users.Api.Contracts;
using PersonalHub.Modules.Users.Application.Commands.UpdateExamPreparation;
using PersonalHub.Modules.Users.Application.Commands.UpdateTimeZone;
using PersonalHub.Modules.Users.Application.Queries.GetExamPreparation;
using PersonalHub.Modules.Users.Application.Queries.GetTimeZone;

namespace PersonalHub.Modules.Users.Api;

[ApiController]
[Route("api/v1/user-preferences")]
public sealed class UserPreferencesController(ICurrentUser currentUser) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> Get(
        [FromServices] GetUserTimeZoneQueryHandler handler,
        CancellationToken cancellationToken)
    {
        var result = await handler.HandleAsync(new GetUserTimeZoneQuery(currentUser.Id), cancellationToken);
        return Ok(new { data = result });
    }

    [HttpGet("exam-preparation")]
    public async Task<IActionResult> GetExamPreparation(
        [FromServices] GetExamPreparationPreferencesQueryHandler handler,
        CancellationToken cancellationToken)
    {
        var result = await handler.HandleAsync(new GetExamPreparationPreferencesQuery(currentUser.Id), cancellationToken);
        return result is null ? Unauthorized() : Ok(new { data = result });
    }

    [HttpPut("exam-preparation")]
    public async Task<IActionResult> UpdateExamPreparation(
        [FromBody] UpdateExamPreparationPreferencesRequest request,
        [FromServices] UpdateExamPreparationPreferencesCommandHandler handler,
        CancellationToken cancellationToken)
    {
        if (!Guid.TryParse(currentUser.Id, out _)) return Forbid();
        var result = await handler.HandleAsync(
            new UpdateExamPreparationPreferencesCommand(currentUser.Id, request.ExamType, request.TargetNet, request.ExamDate),
            cancellationToken);
        return result is null
            ? Unauthorized()
            : Ok(new { data = result });
    }

    [HttpPut("time-zone")]
    public async Task<IActionResult> UpdateTimeZone(
        [FromBody] UpdateUserTimeZoneRequest request,
        [FromServices] UpdateUserTimeZoneCommandHandler handler,
        CancellationToken cancellationToken)
    {
        if (!Guid.TryParse(currentUser.Id, out _)) return Unauthorized();
        var result = await handler.HandleAsync(
            new UpdateUserTimeZoneCommand(currentUser.Id, request.TimeZoneId), cancellationToken);
        return result is null ? Unauthorized() : Ok(new { data = result });
    }
}
