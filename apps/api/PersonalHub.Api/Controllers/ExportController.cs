using Microsoft.AspNetCore.Mvc;
using PersonalHub.Application.Modules.Export.Queries.ExportAsCsv;
using PersonalHub.Application.Modules.Export.Queries.GetExportData;

namespace PersonalHub.Api.Controllers;

[ApiController]
[Route("api/v1/export")]
public class ExportController : ControllerBase
{
    /// <summary>GET /api/v1/export/json?userId=...&amp;moduleKey=...</summary>
    [HttpGet("json")]
    public async Task<IActionResult> ExportJson(
        [FromServices] GetExportDataQueryHandler handler,
        [FromQuery] string userId = "demo_user",
        [FromQuery] string? moduleKey = null,
        CancellationToken cancellationToken = default)
    {
        var data = await handler.HandleAsync(new GetExportDataQuery(userId, moduleKey), cancellationToken);
        return Ok(new { data });
    }

    /// <summary>GET /api/v1/export/csv?userId=...&amp;moduleKey=...</summary>
    [HttpGet("csv")]
    public async Task<IActionResult> ExportCsv(
        [FromServices] ExportAsCsvQueryHandler handler,
        [FromQuery] string userId = "demo_user",
        [FromQuery] string? moduleKey = null,
        CancellationToken cancellationToken = default)
    {
        var csv = await handler.HandleAsync(new ExportAsCsvQuery(userId, moduleKey), cancellationToken);
        var filename = moduleKey != null ? $"personalhub-{moduleKey}.csv" : "personalhub-export.csv";
        return File(
            System.Text.Encoding.UTF8.GetBytes(csv),
            "text/csv;charset=utf-8",
            filename
        );
    }
}
