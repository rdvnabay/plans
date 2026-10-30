using Microsoft.EntityFrameworkCore;
using PersonalHub.Infrastructure.Data;
using PersonalHub.Modules.Exams.Application.Abstractions;
using PersonalHub.Modules.Exams.Domain;

namespace PersonalHub.Modules.Exams.Infrastructure.Repositories;

public sealed class SqlExamRepository(PersonalHubDbContext context) : IExamRepository
{
    public async Task<IReadOnlyList<ExamSubject>> GetCurriculumAsync(ExamType examType, string userId, CancellationToken cancellationToken = default) =>
        await context.ExamSubjects
            .AsNoTracking()
            .Include(s => s.Topics.Where(topic => topic.OwnerUserId == null || topic.OwnerUserId == userId).OrderBy(t => t.Order))
            .Where(s => s.ExamType == examType)
            .ToListAsync(cancellationToken);

    public Task<ExamSubject?> GetSubjectByIdAsync(string subjectId, string? userId, CancellationToken cancellationToken = default) =>
        context.ExamSubjects
            .Include(s => s.Topics.Where(topic => userId == null || topic.OwnerUserId == null || topic.OwnerUserId == userId).OrderBy(t => t.Order))
            .FirstOrDefaultAsync(s => s.Id == subjectId, cancellationToken);

    public async Task<IReadOnlyDictionary<string, ExamSubject>> GetSubjectsByIdsAsync(IReadOnlyCollection<string> subjectIds, string userId, CancellationToken cancellationToken = default) =>
        await context.ExamSubjects
            .AsNoTracking()
            .Include(s => s.Topics.Where(topic => topic.OwnerUserId == null || topic.OwnerUserId == userId).OrderBy(t => t.Order))
            .Where(s => subjectIds.Contains(s.Id))
            .ToDictionaryAsync(s => s.Id, StringComparer.Ordinal, cancellationToken);

    public async Task<IReadOnlyDictionary<string, ExamType>> GetExamTypesAsync(IReadOnlyCollection<string> topicIds, string userId, CancellationToken cancellationToken = default)
    {
        if (topicIds.Count == 0)
            return new Dictionary<string, ExamType>(StringComparer.Ordinal);

        var examTypes =
            from subject in context.ExamSubjects.AsNoTracking()
            from topic in subject.Topics
            where topicIds.Contains(topic.Id) && (topic.OwnerUserId == null || topic.OwnerUserId == userId)
            select new { topic.Id, subject.ExamType };
        return await examTypes.ToDictionaryAsync(item => item.Id, item => item.ExamType, StringComparer.Ordinal, cancellationToken);
    }
    public void AddSubject(ExamSubject subject) => context.ExamSubjects.Add(subject);

    public void RemoveSubject(ExamSubject subject) => context.ExamSubjects.Remove(subject);

    public async Task<IReadOnlyList<MockExam>> GetMockExamsAsync(string userId, ExamType examType, CancellationToken cancellationToken = default) =>
        await context.MockExams.AsNoTracking().Include(exam => exam.Results)
            .Where(exam => exam.UserId == userId && exam.ExamType == examType)
            .OrderByDescending(exam => exam.TakenAt).ToListAsync(cancellationToken);

    public Task<MockExam?> GetMockExamAsync(string userId, Guid id, CancellationToken cancellationToken = default) =>
        context.MockExams.Include(exam => exam.Results).FirstOrDefaultAsync(exam => exam.UserId == userId && exam.Id == id, cancellationToken);

    public void AddMockExam(MockExam exam) => context.MockExams.Add(exam);
}
