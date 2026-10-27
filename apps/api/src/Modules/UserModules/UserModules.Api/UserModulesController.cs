using Microsoft.AspNetCore.Mvc;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.UserModules.Api.Contracts;
using PersonalHub.Modules.UserModules.Application.Commands.UpdateUserModules;
using PersonalHub.Modules.UserModules.Application.Queries.GetUserModules;

namespace PersonalHub.Modules.UserModules.Api;

[ApiController]
[Route("api/v1/user-modules")]
public sealed class UserModulesController(ICurrentUser currentUser) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> Get(
        [FromServices] GetUserModulesQueryHandler handler,
        CancellationToken cancellationToken)
    {
        var modules = await handler.HandleAsync(new GetUserModulesQuery(currentUser.Id), cancellationToken);
        return Ok(new { data = modules });
    }

    [HttpPut]
    public async Task<IActionResult> Update(
        [FromBody] UpdateUserModulesRequest request,
        [FromServices] UpdateUserModulesCommandHandler handler,
        CancellationToken cancellationToken)
    {
        var result = await handler.HandleAsync(
            new UpdateUserModulesCommand(currentUser.Id, request.EnabledModuleKeys),
            cancellationToken);
        return result is null ? Unauthorized() : Ok(new { data = result });
    }
}
