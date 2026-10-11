using PersonalHub.Application.DTOs;

namespace PersonalHub.Application.Interfaces;

public interface IExportService
{
    Task<ExportSummaryDto> GetExportDataAsync(string userId, string? moduleKey = null);
    Task<string> ExportAsCsvAsync(string userId, string? moduleKey = null);
}
