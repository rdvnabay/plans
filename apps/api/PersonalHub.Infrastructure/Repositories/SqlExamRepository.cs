using Microsoft.EntityFrameworkCore;
using PersonalHub.Application.Interfaces;
using PersonalHub.Domain.Entities;
using PersonalHub.Domain.Enums;
using PersonalHub.Infrastructure.Data;

namespace PersonalHub.Infrastructure.Repositories;

public class SqlExamRepository : IExamRepository
{
    private readonly PersonalHubDbContext _context;

    public SqlExamRepository(PersonalHubDbContext context)
    {
        _context = context;
    }

    public async Task<IEnumerable<ExamSubject>> GetCurriculumAsync(ExamType examType, CancellationToken cancellationToken = default)
    {
        return await _context.ExamSubjects
            .Include(s => s.Topics.OrderBy(t => t.Order))
            .Where(s => s.ExamType == examType)
            .ToListAsync(cancellationToken);
    }

    public async Task<ExamSubject?> GetSubjectByIdAsync(string subjectId, CancellationToken cancellationToken = default)
    {
        return await _context.ExamSubjects
            .Include(s => s.Topics.OrderBy(t => t.Order))
            .FirstOrDefaultAsync(s => s.Id == subjectId, cancellationToken);
    }

    public async Task AddSubjectAsync(ExamSubject subject, CancellationToken cancellationToken = default)
    {
        await _context.ExamSubjects.AddAsync(subject, cancellationToken);
        await _context.SaveChangesAsync(cancellationToken);
    }

    public async Task UpdateSubjectAsync(ExamSubject subject, CancellationToken cancellationToken = default)
    {
        _context.ExamSubjects.Update(subject);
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

    public async Task AddTopicAsync(string subjectId, ExamTopic topic, CancellationToken cancellationToken = default)
    {
        var subject = await _context.ExamSubjects
            .Include(s => s.Topics)
            .FirstOrDefaultAsync(s => s.Id == subjectId, cancellationToken);

        if (subject != null)
        {
            subject.Topics.Add(topic);
            await _context.SaveChangesAsync(cancellationToken);
        }
    }

    public async Task UpdateTopicAsync(string subjectId, ExamTopic topic, CancellationToken cancellationToken = default)
    {
        var existing = await _context.ExamTopics.FirstOrDefaultAsync(t => t.Id == topic.Id, cancellationToken);
        if (existing != null)
        {
            existing.Name = topic.Name;
            existing.Order = topic.Order;
            await _context.SaveChangesAsync(cancellationToken);
        }
    }

    public async Task DeleteTopicAsync(string subjectId, string topicId, CancellationToken cancellationToken = default)
    {
        var existing = await _context.ExamTopics.FirstOrDefaultAsync(t => t.Id == topicId, cancellationToken);
        if (existing != null)
        {
            _context.ExamTopics.Remove(existing);
            await _context.SaveChangesAsync(cancellationToken);
        }
    }
}
