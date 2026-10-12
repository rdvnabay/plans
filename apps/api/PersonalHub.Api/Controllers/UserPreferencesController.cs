using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using PersonalHub.Api.Identity;
using PersonalHub.Application.DTOs;
using PersonalHub.Application.Interfaces;
using PersonalHub.Infrastructure.Data;

namespace PersonalHub.Api.Controllers;

[ApiController]
[Route("api/v1/user-preferences")]
public sealed class UserPreferencesController(
    UserManager<PersonalHubUser> userManager,
    ICurrentUser currentUser,
    IUserTimeZoneProvider timeZoneProvider) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> Get(CancellationToken cancellationToken)
    {
        var timeZoneId = await timeZoneProvider.GetTimeZoneIdAsync(currentUser.Id, cancellationToken);
        return Ok(new { data = new UserPreferencesResponse(timeZoneId) });
    }

    [HttpGet("exam-preparation")]
    public async Task<IActionResult> GetExamPreparation(CancellationToken cancellationToken)
    {
        if (!Guid.TryParse(currentUser.Id, out var userId))
            return Ok(new { data = new ExamPreparationPreferencesResponse("tyt", null, null) });

        var user = await userManager.FindByIdAsync(userId.ToString());
        if (user is null)
            return Unauthorized();

        return Ok(new { data = new ExamPreparationPreferencesResponse(user.ExamType, user.ExamTargetNet, user.ExamDate) });
    }

    [HttpPut("exam-preparation")]
    public async Task<IActionResult> UpdateExamPreparation(
        [FromBody] UpdateExamPreparationPreferencesRequest request)
    {
        if (!Guid.TryParse(currentUser.Id, out var userId))
            return Forbid();

        var user = await userManager.FindByIdAsync(userId.ToString());
        if (user is null)
            return Unauthorized();

        user.ExamType = request.ExamType;
        user.ExamTargetNet = request.TargetNet;
        user.ExamDate = request.ExamDate;
        var result = await userManager.UpdateAsync(user);
        if (!result.Succeeded)
        {
            return Problem(
                title: "Sınav hedefi kaydedilemedi.",
                statusCode: StatusCodes.Status500InternalServerError);
        }

        return Ok(new { data = new ExamPreparationPreferencesResponse(user.ExamType, user.ExamTargetNet, user.ExamDate) });
    }

    [HttpPut("time-zone")]
    public async Task<IActionResult> UpdateTimeZone(
        [FromBody] UpdateUserTimeZoneRequest request,
        CancellationToken cancellationToken)
    {
        if (!Guid.TryParse(currentUser.Id, out var userId))
            return Unauthorized();

        var user = await userManager.FindByIdAsync(userId.ToString());
        if (user is null)
            return Unauthorized();

        user.TimeZoneId = request.TimeZoneId;
        var result = await userManager.UpdateAsync(user);
        if (!result.Succeeded)
        {
            return Problem(
                title: "Saat dilimi tercihi kaydedilemedi.",
                statusCode: StatusCodes.Status500InternalServerError);
        }

        return Ok(new { data = new UserPreferencesResponse(user.TimeZoneId) });
    }
}
