using Microsoft.EntityFrameworkCore;
using PersonalHub.BuildingBlocks.Domain.SharedKernel;
using PersonalHub.Domain.StudySessions;
using PersonalHub.Infrastructure.Data;
using PersonalHub.Modules.StudySessions.Application.Abstractions;
using PersonalHub.Modules.StudySessions.Application.Contracts;
using PersonalHub.Modules.StudySessions.Contracts;

namespace PersonalHub.Modules.StudySessions.Infrastructure.Repositories;

/// <summary>
/// SQL persistence adapter for internal StudySessions ports and stable external contracts.
/// All write methods only mutate the shared DbContext; IUnitOfWork remains responsible for saving.
/// </summary>
public class SqlStudySessionRepository :
    IStudySessionRepository,
    IStudySessionStore,
    IStudySessionActivityReader,
    IStudySessionActivityWriter,
    IBookReadingSessionStore,
    IStudySessionGoalProgressReader,
    IStudySessionDashboardReader,
    IStudySessionExportReader
{
    private readonly PersonalHubDbContext _context;

    public SqlStudySessionRepository(PersonalHubDbContext context)
    {
        _context = context;
    }

    public async Task<IEnumerable<StudySession>> GetBetweenAsync(
        string userId,
        DateTime fromUtc,
        DateTime toUtc,
        CancellationToken cancellationToken = default) =>
        await _context.StudySessions
            .AsNoTracking()
            .Where(session => session.UserId == userId
                && session.CreatedAt >= fromUtc
                && session.CreatedAt < toUtc)
            .OrderBy(session => session.CreatedAt)
            .ToListAsync(cancellationToken);

    public async Task<IEnumerable<StudySession>> GetAllAsync(
        string userId,
        CancellationToken cancellationToken = default) =>
        await _context.StudySessions
            .Where(session => session.UserId == userId)
            .OrderByDescending(session => session.CreatedAt)
            .ToListAsync(cancellationToken);

    public async Task<IEnumerable<StudySession>> GetByModuleAsync(
        string userId,
        ModuleType moduleType,
        CancellationToken cancellationToken = default) =>
        await _context.StudySessions
            .AsNoTracking()
            .Where(session => session.UserId == userId && session.ModuleType == moduleType)
            .OrderByDescending(session => session.CreatedAt)
            .ToListAsync(cancellationToken);

    public async Task<IEnumerable<StudySession>> GetByModuleSinceAsync(
        string userId,
        ModuleType moduleType,
        DateTime sinceUtc,
        CancellationToken cancellationToken = default) =>
        await _context.StudySessions
            .AsNoTracking()
            .Where(session => session.UserId == userId
                && session.ModuleType == moduleType
                && session.CreatedAt >= sinceUtc)
            .OrderByDescending(session => session.CreatedAt)
            .ToListAsync(cancellationToken);

    public async Task<StudySessionDashboardData> GetDashboardDataAsync(
        string userId,
        DateTime weekStartUtc,
        DateTime trendStartUtc,
        DateTime trendEndUtc,
        CancellationToken cancellationToken = default)
    {
        var userSessions = _context.StudySessions
            .AsNoTracking()
            .Where(session => session.UserId == userId);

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

    public Task<StudySession?> GetByIdAsync(
        Guid id,
        string userId,
        CancellationToken cancellationToken = default) =>
        _context.StudySessions.FirstOrDefaultAsync(
            session => session.Id == id && session.UserId == userId,
            cancellationToken);

    public Task<StudySession?> GetBySourceAsync(
        string userId,
        Guid sourceRecordId,
        CancellationToken cancellationToken = default) =>
        _context.StudySessions.FirstOrDefaultAsync(
            session => session.UserId == userId && session.SourceRecordId == sourceRecordId,
            cancellationToken);

    public Task<List<StudySession>> GetReadingsAsync(
        string userId,
        string bookId,
        int readingCycleNumber,
        CancellationToken cancellationToken = default) =>
        _context.StudySessions
            .Where(session => session.UserId == userId
                && session.ModuleType == ModuleType.Library
                && session.SubjectId == bookId
                && (session.ReadingCycleNumber ?? 1) == readingCycleNumber)
            .OrderBy(session => session.CreatedAt)
            .ToListAsync(cancellationToken);

    public async Task<IReadOnlyList<StudySessionRecord>> GetByModuleAsync(
        string userId,
        StudySessionModule module,
        CancellationToken cancellationToken = default)
    {
        var moduleType = ToDomainModule(module);
        var sessions = await _context.StudySessions
            .AsNoTracking()
            .Where(session => session.UserId == userId && session.ModuleType == moduleType)
            .OrderByDescending(session => session.CreatedAt)
            .ToListAsync(cancellationToken);

        return sessions.Select(ToContract).ToArray();
    }

    public async Task<IReadOnlyList<StudySessionRecord>> GetByModuleSinceAsync(
        string userId,
        StudySessionModule module,
        DateTime sinceUtc,
        CancellationToken cancellationToken = default)
    {
        var moduleType = ToDomainModule(module);
        var sessions = await _context.StudySessions
            .AsNoTracking()
            .Where(session => session.UserId == userId
                && session.ModuleType == moduleType
                && session.CreatedAt >= sinceUtc)
            .OrderByDescending(session => session.CreatedAt)
            .ToListAsync(cancellationToken);

        return sessions.Select(ToContract).ToArray();
    }

    public void Add(StudySessionActivityDraft activity)
    {
        var entity = StudySession.Create(
            activity.Id,
            activity.UserId,
            ToDomainModule(activity.Module),
            activity.SubjectId,
            activity.SubjectName,
            activity.DurationMinutes,
            activity.CreatedAt,
            activity.CorrectCount,
            activity.IncorrectCount,
            activity.EmptyCount,
            activity.TotalCount,
            activity.StartPage,
            activity.EndPage,
            activity.ReadingCycleNumber,
            activity.Notes,
            activity.SourceRecordId,
            activity.PlanBlockId);

        _context.StudySessions.Add(entity);
    }

    public async Task SyncSportActivityAsync(
        string userId,
        Guid sportSessionId,
        string branch,
        int durationMinutes,
        string? notes,
        DateTime sessionDate,
        DateTime updatedAt,
        CancellationToken cancellationToken = default)
    {
        var activity = await _context.StudySessions.FirstOrDefaultAsync(
            session => session.UserId == userId
                && session.SourceRecordId == sportSessionId,
            cancellationToken);

        if (activity is null)
        {
            _context.StudySessions.Add(StudySession.ForSport(
                Guid.NewGuid(),
                userId,
                sportSessionId,
                branch,
                durationMinutes,
                notes,
                sessionDate,
                updatedAt));
            return;
        }

        activity.MirrorSport(sportSessionId, branch, durationMinutes, notes, sessionDate, updatedAt);
    }

    public async Task RemoveBySourceAsync(
        string userId,
        Guid sourceRecordId,
        CancellationToken cancellationToken = default)
    {
        var activity = await _context.StudySessions.FirstOrDefaultAsync(
            session => session.UserId == userId && session.SourceRecordId == sourceRecordId,
            cancellationToken);

        if (activity is not null)
            _context.StudySessions.Remove(activity);
    }

    public async Task<IReadOnlyList<StudySessionRecord>> GetLibrarySessionsAsync(
        string userId,
        CancellationToken cancellationToken = default)
    {
        var sessions = await _context.StudySessions
            .AsNoTracking()
            .Where(session => session.UserId == userId && session.ModuleType == ModuleType.Library)
            .OrderByDescending(session => session.CreatedAt)
            .ToListAsync(cancellationToken);

        return sessions.Select(ToContract).ToArray();
    }

    public async Task<IReadOnlyList<StudySessionRecord>> GetReadingSessionsAsync(
        string userId,
        string bookId,
        int readingCycleNumber,
        CancellationToken cancellationToken = default)
    {
        var sessions = await _context.StudySessions
            .AsNoTracking()
            .Where(session => session.UserId == userId
                && session.ModuleType == ModuleType.Library
                && session.SubjectId == bookId
                && (session.ReadingCycleNumber ?? 1) == readingCycleNumber)
            .OrderBy(session => session.CreatedAt)
            .ToListAsync(cancellationToken);

        return sessions.Select(ToContract).ToArray();
    }

    public async Task<StudySessionRecord?> GetReadingSessionAsync(
        Guid sessionId,
        string userId,
        string bookId,
        CancellationToken cancellationToken = default)
    {
        var session = await _context.StudySessions
            .AsNoTracking()
            .FirstOrDefaultAsync(item => item.Id == sessionId
                && item.UserId == userId
                && item.ModuleType == ModuleType.Library
                && item.SubjectId == bookId,
                cancellationToken);

        return session is null ? null : ToContract(session);
    }

    public void AddReadingSession(StudySessionActivityDraft session) => Add(session);

    public async Task UpdateReadingSessionAsync(
        Guid sessionId,
        int startPage,
        int endPage,
        string? notes,
        DateTime updatedAt,
        Guid? planBlockId,
        CancellationToken cancellationToken = default)
    {
        var entity = await _context.StudySessions.FirstAsync(
            item => item.Id == sessionId && item.ModuleType == ModuleType.Library,
            cancellationToken);

        entity.UpdateReadingProgress(startPage, endPage, notes, updatedAt);
        entity.LinkPlanBlockIfMissing(planBlockId);
    }

    public async Task RemoveReadingSessionAsync(
        Guid sessionId,
        string userId,
        string bookId,
        CancellationToken cancellationToken = default)
    {
        var entity = await _context.StudySessions.FirstOrDefaultAsync(
            session => session.Id == sessionId
                && session.UserId == userId
                && session.ModuleType == ModuleType.Library
                && session.SubjectId == bookId,
            cancellationToken);

        if (entity is not null)
            _context.StudySessions.Remove(entity);
    }

    public async Task<IReadOnlyList<GoalStudySessionRecord>> GetGoalProgressSessionsAsync(
        string userId,
        CancellationToken cancellationToken = default) =>
        await _context.StudySessions
            .AsNoTracking()
            .Where(session => session.UserId == userId)
            .Select(session => new GoalStudySessionRecord(
                (StudySessionModule)(int)session.ModuleType,
                session.DurationMinutes,
                session.CreatedAt))
            .ToListAsync(cancellationToken);

    public async Task<StudySessionDashboardSnapshot> GetDashboardSnapshotAsync(
        string userId,
        DateTime weekStartUtc,
        DateTime trendStartUtc,
        DateTime trendEndUtc,
        CancellationToken cancellationToken = default)
    {
        var userSessions = _context.StudySessions
            .AsNoTracking()
            .Where(session => session.UserId == userId);

        var moduleTotals = await userSessions
            .GroupBy(session => session.ModuleType)
            .Select(group => new StudySessionModuleTotal(
                (StudySessionModule)(int)group.Key,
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

        return new StudySessionDashboardSnapshot(
            moduleTotals,
            recentSessions.Select(ToContract).ToArray(),
            trendSessions.Select(ToContract).ToArray(),
            activityInstants,
            currentWeekMinutes);
    }

    public async Task<IReadOnlyList<StudySessionRecord>> GetExportSessionsAsync(
        string userId,
        CancellationToken cancellationToken = default)
    {
        var sessions = await _context.StudySessions
            .AsNoTracking()
            .Where(session => session.UserId == userId)
            .OrderByDescending(session => session.CreatedAt)
            .ToListAsync(cancellationToken);

        return sessions.Select(ToContract).ToArray();
    }

    private static StudySessionRecord ToContract(StudySession session) => new(
        session.Id,
        session.UserId,
        (StudySessionModule)(int)session.ModuleType,
        session.SubjectId,
        session.SubjectName,
        session.DurationMinutes,
        session.CorrectCount,
        session.IncorrectCount,
        session.EmptyCount,
        session.TotalCount,
        session.StartPage,
        session.EndPage,
        session.ReadingCycleNumber,
        session.Notes,
        session.SourceRecordId,
        session.PlanBlockId,
        session.CreatedAt,
        session.UpdatedAt);

    private static ModuleType ToDomainModule(StudySessionModule module) =>
        Enum.IsDefined(typeof(ModuleType), (int)module)
            ? (ModuleType)(int)module
            : throw new ArgumentOutOfRangeException(nameof(module), module, "Unknown StudySessions module.");
}
