using Microsoft.AspNetCore.Mvc;
using PersonalHub.Api.Identity;
using PersonalHub.Application.Modules.Dashboard.Queries.GetDashboardSummary;
namespace PersonalHub.Api.Controllers;

[ApiController]
[Route("api/v1/dashboard")]
public class DashboardController : ControllerBase
{
    [HttpGet("summary")]
    public async Task<IActionResult> GetSummary(
        [FromServices] GetDashboardSummaryQueryHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken = default)
    {
        var summary = await handler.HandleAsync(new GetDashboardSummaryQuery(currentUser.Id), cancellationToken);
        return Ok(new { data = summary });
    }
}
