using Microsoft.AspNetCore.Mvc;
using PersonalHub.Api.Identity;
using PersonalHub.Application.Modules.UserPreferences.Commands.UpdateExamPreparation;
using PersonalHub.Application.Modules.UserPreferences.Commands.UpdateTimeZone;
using PersonalHub.Application.Modules.UserPreferences.Contracts;
using PersonalHub.Application.Modules.UserPreferences.Queries.GetExamPreparation;
using PersonalHub.Application.Modules.UserPreferences.Queries.GetTimeZone;

namespace PersonalHub.Api.Controllers;

[ApiController]
[Route("api/v1/user-preferences")]
public sealed class UserPreferencesController(
    ICurrentUser currentUser,
    GetUserTimeZoneQueryHandler getTimeZone,
    GetExamPreparationPreferencesQueryHandler getExamPreparation,
    UpdateExamPreparationPreferencesCommandHandler updateExamPreparation,
    UpdateUserTimeZoneCommandHandler updateTimeZone) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> Get(CancellationToken cancellationToken)
    {
        var result = await getTimeZone.HandleAsync(new GetUserTimeZoneQuery(currentUser.Id), cancellationToken);
        return Ok(new { data = result });
    }

    [HttpGet("exam-preparation")]
    public async Task<IActionResult> GetExamPreparation(CancellationToken cancellationToken)
    {
        var result = await getExamPreparation.HandleAsync(new GetExamPreparationPreferencesQuery(currentUser.Id), cancellationToken);
        return result is null ? Unauthorized() : Ok(new { data = result });
    }

    [HttpPut("exam-preparation")]
    public async Task<IActionResult> UpdateExamPreparation(
        [FromBody] UpdateExamPreparationPreferencesRequest request,
        CancellationToken cancellationToken)
    {
        if (!Guid.TryParse(currentUser.Id, out _)) return Forbid();
        var result = await updateExamPreparation.HandleAsync(
            new UpdateExamPreparationPreferencesCommand(currentUser.Id, request), cancellationToken);
        return result is null
            ? Unauthorized()
            : Ok(new { data = result });
    }

    [HttpPut("time-zone")]
    public async Task<IActionResult> UpdateTimeZone(
        [FromBody] UpdateUserTimeZoneRequest request,
        CancellationToken cancellationToken)
    {
        if (!Guid.TryParse(currentUser.Id, out _)) return Unauthorized();
        var result = await updateTimeZone.HandleAsync(
            new UpdateUserTimeZoneCommand(currentUser.Id, request), cancellationToken);
        return result is null ? Unauthorized() : Ok(new { data = result });
    }
}
