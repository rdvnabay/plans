using Microsoft.EntityFrameworkCore;
using PersonalHub.Domain.Sports;
using PersonalHub.Infrastructure.Data;
using PersonalHub.Modules.Sports.Application.Abstractions;

namespace PersonalHub.Modules.Sports.Infrastructure.Repositories;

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

    public void AddSession(SportSession session) => _context.SportSessions.Add(session);

    public void RemoveSession(SportSession session) => _context.SportSessions.Remove(session);

    public async Task<IEnumerable<PersonalRecord>> GetRecordsAsync(string userId, CancellationToken cancellationToken = default)
    {
        return await _context.PersonalRecords
            .Where(r => r.UserId == userId)
            .OrderByDescending(r => r.AchievedAt)
            .ToListAsync(cancellationToken);
    }

    public Task<PersonalRecord?> GetDistanceRecordAsync(string userId, string branch, CancellationToken cancellationToken = default) =>
        _context.PersonalRecords
            .Where(r => r.UserId == userId && r.Branch == branch && r.Unit == PersonalRecord.DistanceUnit)
            .OrderByDescending(r => r.AchievedAt)
            .FirstOrDefaultAsync(cancellationToken);

    public void AddRecord(PersonalRecord record) => _context.PersonalRecords.Add(record);
}
