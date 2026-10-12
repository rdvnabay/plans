using Microsoft.EntityFrameworkCore;
using PersonalHub.Application.Modules.Exams;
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

    public async Task<IReadOnlyList<ExamSubject>> GetCurriculumAsync(ExamType examType, CancellationToken cancellationToken = default)
    {
        return await _context.ExamSubjects
            .AsNoTracking()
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

}
