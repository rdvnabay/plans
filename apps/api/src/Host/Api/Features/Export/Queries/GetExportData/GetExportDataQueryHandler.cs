using PersonalHub.Api.Features.Export.Contracts;
using PersonalHub.Api.Features.Export.Mapping;
using PersonalHub.Modules.Exams.Contracts;
using PersonalHub.Modules.StudySessions.Application.Abstractions;

namespace PersonalHub.Api.Features.Export.Queries.GetExportData;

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
