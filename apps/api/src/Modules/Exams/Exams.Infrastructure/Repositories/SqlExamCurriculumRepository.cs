using Microsoft.EntityFrameworkCore;
using PersonalHub.Infrastructure.Data;
using PersonalHub.Modules.Exams.Domain;
using PersonalHub.Modules.Exams.Domain.Abstractions;

namespace PersonalHub.Modules.Exams.Infrastructure.Repositories;

internal sealed class SqlExamCurriculumRepository(PersonalHubDbContext context) : IExamCurriculumRepository
{
    public Task<ExamSubject?> GetTrackedAsync(
        string subjectId,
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
