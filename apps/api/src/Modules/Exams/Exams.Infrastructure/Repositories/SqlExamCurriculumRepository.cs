using Microsoft.EntityFrameworkCore;
using PersonalHub.Modules.Exams.Domain;
using PersonalHub.Modules.Exams.Domain.Abstractions;
using PersonalHub.Modules.Exams.Infrastructure.Persistence;

namespace PersonalHub.Modules.Exams.Infrastructure.Repositories;

internal sealed class SqlExamCurriculumRepository(ExamsDbContext context) : IExamCurriculumRepository
{
    public Task<ExamSubject?> GetTrackedAsync(
        ExamSubjectId subjectId,
        string? userId,
        CancellationToken cancellationToken = default) =>
        context.ExamSubjects
            .Include(subject => subject.Topics
                .Where(topic => userId == null
                    || topic.OwnerUserId == null
                    || topic.OwnerUserId == userId)
                .OrderBy(topic => topic.Order))
            .FirstOrDefaultAsync(subject => subject.Id == subjectId, cancellationToken);

    public void Add(ExamSubject subject) =>
        context.ExamSubjects.Add(subject);

    public void Remove(ExamSubject subject) =>
        context.ExamSubjects.Remove(subject);
}
