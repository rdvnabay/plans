using PersonalHub.Application.Modules.Exams.Abstractions;
using PersonalHub.Application.Modules.Exams.Contracts;
using PersonalHub.Application.Modules.Exams.Mapping;

namespace PersonalHub.Application.Modules.Exams.Queries.GetMockExams;

public sealed class GetMockExamsQueryHandler(IExamRepository repository)
{
    public async Task<IReadOnlyList<MockExamDto>> HandleAsync(GetMockExamsQuery query, CancellationToken cancellationToken = default)
    {
        var exams = await repository.GetMockExamsAsync(query.UserId, query.ExamType, cancellationToken);
        return exams.Select(MockExamDtoFactory.From).ToList();
    }
}
