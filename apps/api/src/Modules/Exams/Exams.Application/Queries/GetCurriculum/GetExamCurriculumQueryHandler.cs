using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.Exams.Application.Abstractions;
using PersonalHub.Modules.Exams.Application.Mapping;
using PersonalHub.Modules.Exams.Contracts;

namespace PersonalHub.Modules.Exams.Application.Queries.GetCurriculum;

internal sealed class GetExamCurriculumQueryHandler(IExamRepository repository) : IQueryHandler<GetExamCurriculumQuery, IReadOnlyList<ExamSubjectDto>>
{
    public async Task<IReadOnlyList<ExamSubjectDto>> HandleAsync(
        GetExamCurriculumQuery query,
        CancellationToken cancellationToken = default)
    {
        var subjects = await repository.GetCurriculumAsync(
            ExamMappings.ToDomain(query.ExamType),
            query.UserId,
            cancellationToken);

        return subjects.Select(ExamMappings.ToDto).ToList();
    }
}
