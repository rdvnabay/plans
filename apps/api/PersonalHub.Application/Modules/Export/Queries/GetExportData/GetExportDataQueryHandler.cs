using PersonalHub.Application.Modules.Activity;
using PersonalHub.Application.Modules.Export.Contracts;
using PersonalHub.Application.Interfaces;
using PersonalHub.Application.Modules.Export;

namespace PersonalHub.Application.Modules.Export.Queries.GetExportData;

public sealed class GetExportDataQueryHandler(IStudySessionRepository sessionRepository)
{
    public async Task<ExportSummaryDto> HandleAsync(
        GetExportDataQuery query,
        CancellationToken cancellationToken = default)
    {
        var sessions = await sessionRepository.GetAllAsync(query.UserId, cancellationToken);
        return ExportSessionProjection.CreateSummary(sessions, query.ModuleKey);
    }
}
