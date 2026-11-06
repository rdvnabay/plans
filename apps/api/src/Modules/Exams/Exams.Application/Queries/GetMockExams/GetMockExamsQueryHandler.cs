using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.Exams.Application.Abstractions;
using PersonalHub.Modules.Exams.Application.Contracts;
using PersonalHub.Modules.Exams.Application.Mapping;

namespace PersonalHub.Modules.Exams.Application.Queries.GetMockExams;

internal sealed class GetMockExamsQueryHandler(IExamRepository repository) : IQueryHandler<GetMockExamsQuery, IReadOnlyList<MockExamDto>>
{
    public async Task<IReadOnlyList<MockExamDto>> HandleAsync(
        GetMockExamsQuery query,
        CancellationToken cancellationToken = default)
    {
        var exams = await repository.GetMockExamsAsync(
            query.UserId,
            ExamMappings.ToDomain(query.ExamType),
            cancellationToken);

        return exams.Select(MockExamDtoFactory.From).ToList();
    }
}
