using Microsoft.EntityFrameworkCore;
using PersonalHub.Application.Modules.Exams.Abstractions;
using PersonalHub.Domain.Exams;
using PersonalHub.Infrastructure.Data;

namespace PersonalHub.Infrastructure.Repositories.Exams;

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
