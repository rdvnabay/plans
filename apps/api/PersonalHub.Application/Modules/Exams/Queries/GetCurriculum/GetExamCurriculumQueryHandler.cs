using PersonalHub.Application.Modules.Exams.Abstractions;
using PersonalHub.Domain.Exams;

namespace PersonalHub.Application.Modules.Exams.Queries.GetCurriculum;

public sealed class GetExamCurriculumQueryHandler(IExamRepository repository)
{
    public Task<IReadOnlyList<ExamSubject>> HandleAsync(GetExamCurriculumQuery query, CancellationToken cancellationToken = default) =>
        repository.GetCurriculumAsync(query.ExamType, query.UserId, cancellationToken);
}
