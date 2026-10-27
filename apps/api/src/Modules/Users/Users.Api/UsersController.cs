using Microsoft.AspNetCore.Mvc;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Users.Api.Contracts;
using PersonalHub.Modules.Users.Application.Commands.UpdateModulePreferences;
using PersonalHub.Modules.Users.Application.Queries.GetModulePreferences;

namespace PersonalHub.Modules.Users.Api;

[ApiController]
[Route("api/v1/user-modules")]
public sealed class UsersController(ICurrentUser currentUser) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> Get(
        [FromServices] GetModulePreferencesQueryHandler handler,
        CancellationToken cancellationToken)
    {
        var modules = await handler.HandleAsync(new GetModulePreferencesQuery(currentUser.Id), cancellationToken);
        return Ok(new { data = modules });
    }

    [HttpPut]
    public async Task<IActionResult> Update(
        [FromBody] UpdateModulePreferencesRequest request,
        [FromServices] UpdateModulePreferencesCommandHandler handler,
        CancellationToken cancellationToken)
    {
        var result = await handler.HandleAsync(
            new UpdateModulePreferencesCommand(currentUser.Id, request.EnabledModuleKeys),
            cancellationToken);
        return result is null ? Unauthorized() : Ok(new { data = result });
    }
}
