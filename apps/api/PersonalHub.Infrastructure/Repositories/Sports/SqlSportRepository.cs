using Microsoft.EntityFrameworkCore;
using PersonalHub.Application.Modules.Sports.Abstractions;
using PersonalHub.Domain.Sports;
using PersonalHub.Infrastructure.Data;

namespace PersonalHub.Infrastructure.Repositories.Sports;

public class SqlSportRepository : ISportRepository
{
    private readonly PersonalHubDbContext _context;

    public SqlSportRepository(PersonalHubDbContext context)
    {
        _context = context;
    }

    public async Task<IEnumerable<SportSession>> GetAllSessionsAsync(string userId, CancellationToken cancellationToken = default)
    {
        return await _context.SportSessions
            .Where(s => s.UserId == userId)
            .OrderByDescending(s => s.SessionDate)
            .ToListAsync(cancellationToken);
    }

    public async Task<SportSession?> GetSessionByIdAsync(Guid id, string userId, CancellationToken cancellationToken = default)
    {
        return await _context.SportSessions.FirstOrDefaultAsync(s => s.Id == id && s.UserId == userId, cancellationToken);
    }

    public async Task AddSessionAsync(SportSession session, CancellationToken cancellationToken = default)
    {
        await _context.SportSessions.AddAsync(session, cancellationToken);
        await _context.SaveChangesAsync(cancellationToken);
    }

    public async Task UpdateSessionAsync(SportSession session, CancellationToken cancellationToken = default)
    {
        _context.SportSessions.Update(session);
        await _context.SaveChangesAsync(cancellationToken);
    }

    public async Task DeleteSessionAsync(Guid id, string userId, CancellationToken cancellationToken = default)
    {
        var session = await _context.SportSessions.FirstOrDefaultAsync(s => s.Id == id && s.UserId == userId, cancellationToken);
        if (session != null)
        {
            _context.SportSessions.Remove(session);
            await _context.SaveChangesAsync(cancellationToken);
        }
    }

    public async Task<IEnumerable<PersonalRecord>> GetRecordsAsync(string userId, CancellationToken cancellationToken = default)
    {
        return await _context.PersonalRecords
            .Where(r => r.UserId == userId)
            .OrderByDescending(r => r.AchievedAt)
            .ToListAsync(cancellationToken);
    }

    public async Task AddRecordAsync(PersonalRecord record, CancellationToken cancellationToken = default)
    {
        await _context.PersonalRecords.AddAsync(record, cancellationToken);
        await _context.SaveChangesAsync(cancellationToken);
    }

    public async Task UpdateRecordAsync(PersonalRecord record, CancellationToken cancellationToken = default)
    {
        _context.PersonalRecords.Update(record);
        await _context.SaveChangesAsync(cancellationToken);
    }
}
