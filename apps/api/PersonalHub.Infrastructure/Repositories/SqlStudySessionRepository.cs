using Microsoft.EntityFrameworkCore;
using PersonalHub.Application.Interfaces;
using PersonalHub.Domain.Entities;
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

    public async Task<StudySession?> GetByIdAsync(Guid id, CancellationToken cancellationToken = default)
    {
        return await _context.StudySessions
            .FirstOrDefaultAsync(s => s.Id == id, cancellationToken);
    }

    public async Task AddAsync(StudySession session, CancellationToken cancellationToken = default)
    {
        await _context.StudySessions.AddAsync(session, cancellationToken);
        await _context.SaveChangesAsync(cancellationToken);
    }

    public async Task UpdateAsync(StudySession session, CancellationToken cancellationToken = default)
    {
        _context.StudySessions.Update(session);
        await _context.SaveChangesAsync(cancellationToken);
    }
}
