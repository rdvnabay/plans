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
        var userId = Guid.TryParse(currentUser.Id, out var id) ? id : (Guid?)null;
        var preferences = await getModules.HandleAsync(new GetUserModulesQuery(userId), cancellationToken);
        return Ok(new { data = new { catalog = ModuleCatalog.All, preferences } });
    }

    [HttpPut]
    public async Task<IActionResult> Update([FromBody] UpdateUserModulesRequest request, CancellationToken cancellationToken)
    {
        if (!Guid.TryParse(currentUser.Id, out var userId)) return Unauthorized();
        var result = await updateModules.HandleAsync(new UpdateUserModulesCommand(userId, request.EnabledModuleKeys), cancellationToken);
        return result is null ? Unauthorized() : Ok(new { data = result });
    }
}
