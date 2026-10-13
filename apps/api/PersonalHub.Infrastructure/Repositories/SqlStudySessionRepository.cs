using PersonalHub.Application.Modules.Activity;
using Microsoft.EntityFrameworkCore;
using PersonalHub.Application.Interfaces;
using PersonalHub.Domain.Entities;
using PersonalHub.Domain.Enums;
using PersonalHub.Infrastructure.Data;

namespace PersonalHub.Infrastructure.Repositories;

public class SqlStudySessionRepository : IStudySessionRepository
{
    private readonly PersonalHubDbContext _context;

    public SqlStudySessionRepository(PersonalHubDbContext context)
    {
        _context = context;
    }

    public async Task<IEnumerable<StudySession>> GetAllAsync(string userId, CancellationToken cancellationToken = default)
    {
        return await _context.StudySessions
            .Where(s => s.UserId == userId)
            .OrderByDescending(s => s.CreatedAt)
            .ToListAsync(cancellationToken);
    }

    public async Task<IEnumerable<StudySession>> GetByModuleAsync(string userId, ModuleType moduleType, CancellationToken cancellationToken = default)
    {
        return await _context.StudySessions
            .AsNoTracking()
            .Where(session => session.UserId == userId && session.ModuleType == moduleType)
            .OrderByDescending(session => session.CreatedAt)
            .ToListAsync(cancellationToken);
    }

    public async Task AddAsync(StudySession session, CancellationToken cancellationToken = default)
    {
        await _context.StudySessions.AddAsync(session, cancellationToken);
        await _context.SaveChangesAsync(cancellationToken);
    }

    public Task<StudySession?> GetByIdAsync(Guid id, string userId, CancellationToken cancellationToken = default) =>
        _context.StudySessions.FirstOrDefaultAsync(session => session.Id == id && session.UserId == userId, cancellationToken);

    public async Task UpdateAsync(StudySession session, string userId, CancellationToken cancellationToken = default)
    {
        var existing = await GetByIdAsync(session.Id, userId, cancellationToken);
        if (existing is null)
            return;

        if (existing.ModuleType == ModuleType.Library)
        {
            existing.UpdateReadingProgress(session.StartPage ?? 0, session.EndPage ?? 0, session.Notes, session.UpdatedAt);
        }
        else
        {
            existing.UpdateExamResults(session.DurationMinutes, session.CorrectCount ?? 0, session.IncorrectCount ?? 0,
                session.EmptyCount ?? 0, session.Notes, session.UpdatedAt);
        }
        await _context.SaveChangesAsync(cancellationToken);
    }

    public async Task DeleteAsync(Guid id, string userId, CancellationToken cancellationToken = default)
    {
        var session = await GetByIdAsync(id, userId, cancellationToken);
        if (session is null)
            return;

        _context.StudySessions.Remove(session);
        await _context.SaveChangesAsync(cancellationToken);
    }

}
