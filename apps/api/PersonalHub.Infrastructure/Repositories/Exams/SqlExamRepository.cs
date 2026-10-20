using Microsoft.EntityFrameworkCore;
using PersonalHub.Application.Modules.Exams.Abstractions;
using PersonalHub.Domain.Exams;
using PersonalHub.Infrastructure.Data;

namespace PersonalHub.Infrastructure.Repositories.Exams;

public class SqlExamRepository : IExamRepository
{
    private readonly PersonalHubDbContext _context;

    public SqlExamRepository(PersonalHubDbContext context)
    {
        _context = context;
    }

    public async Task<IReadOnlyList<ExamSubject>> GetCurriculumAsync(ExamType examType, string userId, CancellationToken cancellationToken = default)
    {
        return await _context.ExamSubjects
            .AsNoTracking()
            .Include(s => s.Topics.Where(topic => topic.OwnerUserId == null || topic.OwnerUserId == userId).OrderBy(t => t.Order))
            .Where(s => s.ExamType == examType)
            .ToListAsync(cancellationToken);
    }

    public async Task<ExamSubject?> GetSubjectByIdAsync(string subjectId, string userId, CancellationToken cancellationToken = default)
    {
        return await _context.ExamSubjects
            .Include(s => s.Topics.Where(topic => topic.OwnerUserId == null || topic.OwnerUserId == userId).OrderBy(t => t.Order))
            .FirstOrDefaultAsync(s => s.Id == subjectId, cancellationToken);
    }

    public async Task<IReadOnlyDictionary<string, ExamSubject>> GetSubjectsByIdsAsync(IReadOnlyCollection<string> subjectIds, string userId, CancellationToken cancellationToken = default)
    {
        return await _context.ExamSubjects
            .AsNoTracking()
            .Include(s => s.Topics.Where(topic => topic.OwnerUserId == null || topic.OwnerUserId == userId).OrderBy(t => t.Order))
            .Where(s => subjectIds.Contains(s.Id))
            .ToDictionaryAsync(s => s.Id, StringComparer.Ordinal, cancellationToken);
    }

    public async Task AddSubjectAsync(ExamSubject subject, CancellationToken cancellationToken = default)
    {
        await _context.ExamSubjects.AddAsync(subject, cancellationToken);
        await _context.SaveChangesAsync(cancellationToken);
    }

    public async Task UpdateSubjectAsync(ExamSubject subject, CancellationToken cancellationToken = default)
    {
        await _context.SaveChangesAsync(cancellationToken);
    }

    public async Task DeleteSubjectAsync(string subjectId, CancellationToken cancellationToken = default)
    {
        var subject = await _context.ExamSubjects.FirstOrDefaultAsync(s => s.Id == subjectId, cancellationToken);
        if (subject != null)
        {
            _context.ExamSubjects.Remove(subject);
            await _context.SaveChangesAsync(cancellationToken);
        }
    }

    public async Task<IReadOnlyList<MockExam>> GetMockExamsAsync(string userId, ExamType examType, CancellationToken cancellationToken = default) =>
        await _context.MockExams.AsNoTracking().Include(exam => exam.Results)
            .Where(exam => exam.UserId == userId && exam.ExamType == examType)
            .OrderByDescending(exam => exam.TakenAt).ToListAsync(cancellationToken);

    public Task<MockExam?> GetMockExamAsync(string userId, Guid id, CancellationToken cancellationToken = default) =>
        _context.MockExams.Include(exam => exam.Results).FirstOrDefaultAsync(exam => exam.UserId == userId && exam.Id == id, cancellationToken);

    public async Task AddMockExamAsync(MockExam exam, CancellationToken cancellationToken = default)
    {
        await _context.MockExams.AddAsync(exam, cancellationToken);
        await _context.SaveChangesAsync(cancellationToken);
    }

    public async Task<ExamTopic> AddPersonalTopicAsync(string subjectId, string userId, string name, int order, CancellationToken cancellationToken = default)
    {
        var subject = await GetSubjectByIdAsync(subjectId, userId, cancellationToken)
            ?? throw new KeyNotFoundException($"Subject not found: {subjectId}");
        var topic = subject.AddTopic($"usr_{Guid.NewGuid():N}"[..16], name, order, userId);
        await _context.SaveChangesAsync(cancellationToken);
        return topic;
    }

}
