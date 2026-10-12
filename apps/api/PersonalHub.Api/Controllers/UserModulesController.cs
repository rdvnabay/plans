using Microsoft.AspNetCore.Mvc;
using PersonalHub.Api.Identity;
using PersonalHub.Application.Modules.UserModules;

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
        var preferences = await getModules.HandleAsync(userId, cancellationToken);
        return Ok(new { data = new { catalog = ModuleCatalog.All, preferences } });
    }

    [HttpPut]
    public async Task<IActionResult> Update([FromBody] UpdateUserModulesRequest request, CancellationToken cancellationToken)
    {
        if (!Guid.TryParse(currentUser.Id, out var userId)) return Unauthorized();
        try
        {
            var result = await updateModules.HandleAsync(userId, request.EnabledModuleKeys, cancellationToken);
            return result is null ? Unauthorized() : Ok(new { data = result });
        }
        catch (ArgumentException exception)
        {
            return BadRequest(new ProblemDetails { Title = "Geçersiz modül tercihi", Detail = exception.Message, Status = StatusCodes.Status400BadRequest });
        }
    }
}

public sealed record UpdateUserModulesRequest(IReadOnlyCollection<string> EnabledModuleKeys);
