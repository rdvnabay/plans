using Microsoft.AspNetCore.Mvc;
using PersonalHub.Application.Interfaces;

namespace PersonalHub.Api.Controllers;

[ApiController]
[Route("api/v1/export")]
public class ExportController : ControllerBase
{
    private readonly IExportService _exportService;

    public ExportController(IExportService exportService)
    {
        _exportService = exportService;
    }

    /// <summary>GET /api/v1/export/json?userId=...&amp;moduleKey=...</summary>
    [HttpGet("json")]
    public async Task<IActionResult> ExportJson(
        [FromQuery] string userId = "demo_user",
        [FromQuery] string? moduleKey = null)
    {
        var data = await _exportService.GetExportDataAsync(userId, moduleKey);
        return Ok(new { data });
    }

    /// <summary>GET /api/v1/export/csv?userId=...&amp;moduleKey=...</summary>
    [HttpGet("csv")]
    public async Task<IActionResult> ExportCsv(
        [FromQuery] string userId = "demo_user",
        [FromQuery] string? moduleKey = null)
    {
        var csv = await _exportService.ExportAsCsvAsync(userId, moduleKey);
        var filename = moduleKey != null ? $"personalhub-{moduleKey}.csv" : "personalhub-export.csv";
        return File(
            System.Text.Encoding.UTF8.GetBytes(csv),
            "text/csv;charset=utf-8",
            filename
        );
    }
}
