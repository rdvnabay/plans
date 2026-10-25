using PersonalHub.Application.Modules.Activity.Abstractions;
using PersonalHub.Application.Modules.Export.Contracts;
using PersonalHub.Application.Modules.Export.Mapping;
using PersonalHub.Modules.Exams.Contracts;

namespace PersonalHub.Application.Modules.Export.Queries.GetExportData;

public sealed class GetExportDataQueryHandler(IStudySessionRepository sessionRepository, IExamStudyInsightsApi examStudyInsightsApi)
{
    public async Task<ExportSummaryDto> HandleAsync(
        GetExportDataQuery query,
        CancellationToken cancellationToken = default)
    {
        var sessions = await sessionRepository.GetAllAsync(query.UserId, cancellationToken);
        var examTypes = await examStudyInsightsApi.GetExamTypeKeysAsync(
            ExportSessionProjection.ExamTopicIds(sessions), query.UserId, cancellationToken);
        return ExportSessionProjection.CreateSummary(sessions, examTypes, examStudyInsightsApi, query.ModuleKey);
    }
}
