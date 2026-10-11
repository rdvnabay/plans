using Microsoft.AspNetCore.Mvc;
using PersonalHub.Application.Interfaces;

namespace PersonalHub.Api.Controllers;

[ApiController]
[Route("api/v1/dashboard")]
public class DashboardController : ControllerBase
{
    private readonly IDashboardService _dashboardService;

    public DashboardController(IDashboardService dashboardService)
    {
        _dashboardService = dashboardService;
    }

    [HttpGet("summary")]
    public async Task<IActionResult> GetSummary([FromQuery] string userId = "demo_user")
    {
        var summary = await _dashboardService.GetDashboardSummaryAsync(userId);
        return Ok(new { data = summary });
    }
}
