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
