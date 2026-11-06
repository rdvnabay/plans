using Microsoft.EntityFrameworkCore;
using PersonalHub.Domain.Sports;
using PersonalHub.Modules.Sports.Application.Abstractions;
using PersonalHub.Modules.Sports.Infrastructure.Persistence;

namespace PersonalHub.Modules.Sports.Infrastructure.Repositories;

internal sealed class SqlSportRepository(SportsDbContext context) : ISportRepository
{
    public async Task<IEnumerable<SportSession>> GetAllSessionsAsync(
        string userId,
        CancellationToken cancellationToken = default)
    {
        return await context.SportSessions
            .Where(s => s.UserId == userId)
            .OrderByDescending(s => s.SessionDate)
            .ToListAsync(cancellationToken);
    }

    public async Task<SportSession?> GetSessionByIdAsync(
        SportSessionId id,
        string userId,
        CancellationToken cancellationToken = default)
    {
        return await context.SportSessions.FirstOrDefaultAsync(
            s => s.Id == id && s.UserId == userId,
            cancellationToken);
    }

    public void AddSession(SportSession session) => context.SportSessions.Add(session);

    public void RemoveSession(SportSession session) => context.SportSessions.Remove(session);

    public async Task<IEnumerable<PersonalRecord>> GetRecordsAsync(
        string userId,
        CancellationToken cancellationToken = default)
    {
        return await context.PersonalRecords
            .Where(r => r.UserId == userId)
            .OrderByDescending(r => r.AchievedAt)
            .ToListAsync(cancellationToken);
    }

    public Task<PersonalRecord?> GetDistanceRecordAsync(
        string userId,
        string branch,
        CancellationToken cancellationToken = default) =>
        context.PersonalRecords
            .Where(r => r.UserId == userId && r.Branch == branch && r.Unit == PersonalRecord.DistanceUnit)
            .OrderByDescending(r => r.AchievedAt)
            .FirstOrDefaultAsync(cancellationToken);

    public void AddRecord(PersonalRecord record) => context.PersonalRecords.Add(record);
}
