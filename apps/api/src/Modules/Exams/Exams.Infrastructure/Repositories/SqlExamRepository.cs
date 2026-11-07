using Microsoft.EntityFrameworkCore;
using PersonalHub.Modules.Exams.Application.Abstractions;
using PersonalHub.Modules.Exams.Domain;
using PersonalHub.Modules.Exams.Infrastructure.Persistence;

namespace PersonalHub.Modules.Exams.Infrastructure.Repositories;

internal sealed class SqlExamRepository(ExamsDbContext context) : IExamRepository
{
    public async Task<IReadOnlyList<ExamSubject>> GetCurriculumAsync(
        ExamType examType,
        string userId,
        CancellationToken cancellationToken = default) =>
        await context.ExamSubjects
            .AsNoTracking()
            .Include(subject => subject.Topics
                .Where(topic => topic.OwnerUserId == null || topic.OwnerUserId == userId)
                .OrderBy(topic => topic.Order))
            .Where(subject => subject.ExamType == examType)
            .ToListAsync(cancellationToken);

    public async Task<IReadOnlyDictionary<string, ExamSubject>> GetSubjectsByIdsAsync(
        IReadOnlyCollection<string> subjectIds,
        string userId,
        CancellationToken cancellationToken = default) =>
        await context.ExamSubjects
            .AsNoTracking()
            .Include(subject => subject.Topics
                .Where(topic => topic.OwnerUserId == null || topic.OwnerUserId == userId)
                .OrderBy(topic => topic.Order))
            .Where(subject => subjectIds.Contains(subject.Id))
            .ToDictionaryAsync(subject => subject.Id, StringComparer.Ordinal, cancellationToken);

    public async Task<IReadOnlyDictionary<string, ExamType>> GetExamTypesAsync(
        IReadOnlyCollection<string> topicIds,
        string userId,
        CancellationToken cancellationToken = default)
    {
        if (topicIds.Count == 0)
            return new Dictionary<string, ExamType>(StringComparer.Ordinal);

        var examTypes =
            from subject in context.ExamSubjects.AsNoTracking()
            from topic in subject.Topics
            where topicIds.Contains(topic.Id)
                && (topic.OwnerUserId == null || topic.OwnerUserId == userId)
            select new { topic.Id, subject.ExamType };

        return await examTypes.ToDictionaryAsync(
            item => item.Id,
            item => item.ExamType,
            StringComparer.Ordinal,
            cancellationToken);
    }

    public async Task<IReadOnlyList<MockExam>> GetMockExamsAsync(
        string userId,
        ExamType examType,
        CancellationToken cancellationToken = default) =>
        await context.MockExams
            .AsNoTracking()
            .Include(exam => exam.Results)
            .Where(exam => exam.UserId == userId && exam.ExamType == examType)
            .OrderByDescending(exam => exam.TakenAt)
            .ToListAsync(cancellationToken);

    public Task<MockExam?> GetMockExamAsync(
        string userId,
        Guid id,
        CancellationToken cancellationToken = default)
    {
        var mockExamId = new MockExamId(id);
        return context.MockExams
            .Include(exam => exam.Results)
            .FirstOrDefaultAsync(exam => exam.UserId == userId && exam.Id == mockExamId, cancellationToken);
    }
}
