using Microsoft.AspNetCore.Mvc;
using PersonalHub.Application.Modules.Dashboard.Queries.GetDashboardSummary;

namespace PersonalHub.Api.Controllers;

[ApiController]
[Route("api/v1/dashboard")]
public class DashboardController : ControllerBase
{
    [HttpGet("summary")]
    public async Task<IActionResult> GetSummary(
        [FromServices] GetDashboardSummaryQueryHandler handler,
        [FromQuery] string userId = "demo_user",
        CancellationToken cancellationToken = default)
    {
        var summary = await handler.HandleAsync(new GetDashboardSummaryQuery(userId), cancellationToken);
        return Ok(new { data = summary });
    }
}
