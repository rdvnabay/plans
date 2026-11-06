using PersonalHub.Modules.Exams.Domain;
using PersonalHub.Modules.Exams.Domain.Abstractions;
using PersonalHub.Modules.Exams.Infrastructure.Persistence;

namespace PersonalHub.Modules.Exams.Infrastructure.Repositories;

internal sealed class SqlMockExamRepository(ExamsDbContext context) : IMockExamRepository
{
    public void Add(MockExam mockExam) =>
        context.MockExams.Add(mockExam);
}
