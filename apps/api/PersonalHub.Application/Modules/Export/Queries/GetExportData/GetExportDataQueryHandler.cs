using PersonalHub.Application.Modules.Activity.Abstractions;
using PersonalHub.Application.Modules.Exams.Abstractions;
using PersonalHub.Application.Modules.Export.Contracts;
using PersonalHub.Application.Modules.Export.Mapping;

namespace PersonalHub.Application.Modules.Export.Queries.GetExportData;

public sealed class GetExportDataQueryHandler(IStudySessionRepository sessionRepository, IExamTopicTypeReader examTopicTypeReader)
{
    public async Task<ExportSummaryDto> HandleAsync(
        GetExportDataQuery query,
        CancellationToken cancellationToken = default)
    {
        var sessions = await sessionRepository.GetAllAsync(query.UserId, cancellationToken);
        var examTypes = await examTopicTypeReader.GetExamTypesAsync(
            ExportSessionProjection.ExamTopicIds(sessions), query.UserId, cancellationToken);
        return ExportSessionProjection.CreateSummary(sessions, examTypes, query.ModuleKey);
    }
}
