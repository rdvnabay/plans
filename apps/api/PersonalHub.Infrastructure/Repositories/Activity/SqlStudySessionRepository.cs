using Microsoft.EntityFrameworkCore;
using PersonalHub.Application.Modules.Activity.Abstractions;
using PersonalHub.Application.Modules.Activity.Contracts;
using PersonalHub.Domain.SharedKernel;
using PersonalHub.Domain.StudySessions;
using PersonalHub.Infrastructure.Data;
using PersonalHub.Modules.Goals.Application.Abstractions;
using PersonalHub.Modules.StudySessions.Application.Abstractions;

namespace PersonalHub.Infrastructure.Repositories.Activity;

/// <summary>
/// Günlük oturumlarının tek SQL adaptörü: Activity okuma portunu ve StudySessions modül portunu birlikte uygular.
/// </summary>
public class SqlStudySessionRepository : IStudySessionRepository, IStudySessionStore, IGoalStudySessionProvider
{
    private readonly PersonalHubDbContext _context;

    public SqlStudySessionRepository(PersonalHubDbContext context)
    {
        _context = context;
    }

    public async Task<IEnumerable<StudySession>> GetBetweenAsync(string userId, DateTime fromUtc, DateTime toUtc, CancellationToken cancellationToken = default) =>
        await _context.StudySessions
            .AsNoTracking()
            .Where(s => s.UserId == userId && s.CreatedAt >= fromUtc && s.CreatedAt < toUtc)
            .OrderBy(s => s.CreatedAt)
            .ToListAsync(cancellationToken);

    public async Task<IEnumerable<StudySession>> GetAllAsync(string userId, CancellationToken cancellationToken = default)
    {
        return await _context.StudySessions
            .Where(s => s.UserId == userId)
            .OrderByDescending(s => s.CreatedAt)
            .ToListAsync(cancellationToken);
    }

    async Task<IReadOnlyCollection<StudySession>> IGoalStudySessionProvider.GetAllAsync(string userId, CancellationToken cancellationToken) =>
        await _context.StudySessions
            .Where(s => s.UserId == userId)
            .OrderByDescending(s => s.CreatedAt)
            .ToListAsync(cancellationToken);

    public async Task<IEnumerable<StudySession>> GetByModuleAsync(string userId, ModuleType moduleType, CancellationToken cancellationToken = default)
    {
        return await _context.StudySessions
            .AsNoTracking()
            .Where(session => session.UserId == userId && session.ModuleType == moduleType)
            .OrderByDescending(session => session.CreatedAt)
            .ToListAsync(cancellationToken);
    }

    public async Task<IEnumerable<StudySession>> GetByModuleSinceAsync(
        string userId,
        ModuleType moduleType,
        DateTime sinceUtc,
        CancellationToken cancellationToken = default)
    {
        return await _context.StudySessions
            .AsNoTracking()
            .Where(session => session.UserId == userId
                && session.ModuleType == moduleType
                && session.CreatedAt >= sinceUtc)
            .OrderByDescending(session => session.CreatedAt)
            .ToListAsync(cancellationToken);
    }

    public async Task<StudySessionDashboardData> GetDashboardDataAsync(
        string userId,
        DateTime weekStartUtc,
        DateTime trendStartUtc,
        DateTime trendEndUtc,
        CancellationToken cancellationToken = default)
    {
        var userSessions = _context.StudySessions.AsNoTracking().Where(session => session.UserId == userId);
        var moduleSummaries = await userSessions
            .GroupBy(session => session.ModuleType)
            .Select(group => new StudySessionModuleSummary(
                group.Key,
                group.Sum(session => session.DurationMinutes),
                group.Count()))
            .ToListAsync(cancellationToken);

        var recentSessions = await userSessions
            .OrderByDescending(session => session.CreatedAt)
            .Take(10)
            .ToListAsync(cancellationToken);

        var trendSessions = await userSessions
            .Where(session => session.CreatedAt >= trendStartUtc && session.CreatedAt < trendEndUtc)
            .OrderByDescending(session => session.CreatedAt)
            .ToListAsync(cancellationToken);

        var activityInstants = await userSessions
            .Select(session => session.CreatedAt)
            .ToListAsync(cancellationToken);

        var currentWeekMinutes = await userSessions
            .Where(session => session.CreatedAt >= weekStartUtc)
            .SumAsync(session => (int?)session.DurationMinutes, cancellationToken) ?? 0;

        return new StudySessionDashboardData(
            moduleSummaries,
            recentSessions,
            trendSessions,
            activityInstants,
            currentWeekMinutes);
    }

    public void Add(StudySession session) => _context.StudySessions.Add(session);

    public void Remove(StudySession session) => _context.StudySessions.Remove(session);

    public Task<StudySession?> GetByIdAsync(Guid id, string userId, CancellationToken cancellationToken = default) =>
        _context.StudySessions.FirstOrDefaultAsync(session => session.Id == id && session.UserId == userId, cancellationToken);

    public Task<StudySession?> GetBySourceAsync(string userId, Guid sourceRecordId, CancellationToken cancellationToken = default) =>
        _context.StudySessions.FirstOrDefaultAsync(session => session.UserId == userId && session.SourceRecordId == sourceRecordId, cancellationToken);

    public Task<List<StudySession>> GetReadingsAsync(string userId, string bookId, int readingCycleNumber, CancellationToken cancellationToken = default) =>
        _context.StudySessions
            .Where(session => session.UserId == userId
                && session.ModuleType == ModuleType.Library
                && session.SubjectId == bookId
                && (session.ReadingCycleNumber ?? 1) == readingCycleNumber)
            .OrderBy(session => session.CreatedAt)
            .ToListAsync(cancellationToken);

}
