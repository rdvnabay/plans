using PersonalHub.Modules.Exams.Application.Abstractions;
using PersonalHub.Modules.Exams.Application.Mapping;
using PersonalHub.Modules.Exams.Contracts;

namespace PersonalHub.Modules.Exams.Application.Queries.GetCurriculum;

public sealed class GetExamCurriculumQueryHandler(IExamRepository repository)
{
    public async Task<IReadOnlyList<ExamSubjectDto>> HandleAsync(GetExamCurriculumQuery query, CancellationToken cancellationToken = default) =>
        (await repository.GetCurriculumAsync(ExamMappings.ToDomain(query.ExamType), query.UserId, cancellationToken)).Select(ExamMappings.ToDto).ToList();
}
