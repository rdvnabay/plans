using PersonalHub.Application.Modules.Exams;
using PersonalHub.Domain.Entities;

namespace PersonalHub.Application.Modules.Exams.Queries.GetCurriculum;

public sealed class GetExamCurriculumQueryHandler(IExamRepository repository)
{
    public Task<IReadOnlyList<ExamSubject>> HandleAsync(GetExamCurriculumQuery query, CancellationToken cancellationToken = default) =>
        repository.GetCurriculumAsync(query.ExamType, query.UserId, cancellationToken);
}
