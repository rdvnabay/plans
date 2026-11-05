using PersonalHub.Infrastructure.Data;
using PersonalHub.Modules.Exams.Domain;
using PersonalHub.Modules.Exams.Domain.Abstractions;

namespace PersonalHub.Modules.Exams.Infrastructure.Repositories;

internal sealed class SqlMockExamRepository(PersonalHubDbContext context) : IMockExamRepository
{
    public void Add(MockExam mockExam) =>
        context.MockExams.Add(mockExam);
}
