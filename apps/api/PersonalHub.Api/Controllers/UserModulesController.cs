using Microsoft.AspNetCore.Mvc;
using PersonalHub.Api.Identity;
using PersonalHub.Application.Modules.UserModules.Commands.UpdateUserModules;
using PersonalHub.Application.Modules.UserModules.Contracts;
using PersonalHub.Application.Modules.UserModules.Queries.GetUserModules;

namespace PersonalHub.Api.Controllers;

[ApiController]
[Route("api/v1/user-modules")]
public sealed class UserModulesController(
    ICurrentUser currentUser,
    GetUserModulesQueryHandler getModules,
    UpdateUserModulesCommandHandler updateModules) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> Get(CancellationToken cancellationToken)
    {
        var modules = await getModules.HandleAsync(new GetUserModulesQuery(currentUser.Id), cancellationToken);
        return Ok(new { data = modules });
    }

    [HttpPut]
    public async Task<IActionResult> Update([FromBody] UpdateUserModulesRequest request, CancellationToken cancellationToken)
    {
        var result = await updateModules.HandleAsync(new UpdateUserModulesCommand(currentUser.Id, request.EnabledModuleKeys), cancellationToken);
        return result is null ? Unauthorized() : Ok(new { data = result });
    }
}
