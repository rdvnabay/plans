using Microsoft.EntityFrameworkCore;
using PersonalHub.BuildingBlocks.Domain.SharedKernel;
using PersonalHub.Domain.StudySessions;
using PersonalHub.Infrastructure.Data;
using PersonalHub.Modules.Goals.Application.Abstractions;
using PersonalHub.Modules.StudySessions.Application.Abstractions;
using ApplicationStudySessionModuleSummary = PersonalHub.Modules.StudySessions.Application.Contracts.StudySessionModuleSummary;
using PersonalHub.Modules.StudySessions.Contracts;

namespace PersonalHub.Modules.StudySessions.Infrastructure.Repositories;

/// <summary>
/// Günlük oturumlarının tek SQL adaptörü: Activity okuma portunu ve StudySessions modül portunu birlikte uygular.
/// </summary>
public class SqlStudySessionRepository :
    IStudySessionRepository,
    IStudySessionStore,
    IGoalStudySessionProvider,
    IStudySessionModuleReader,
    IStudySessionActivityWriter,
    IBookReadingSessionReader,
    IStudySessionGoalProgressReader,
    IStudySessionDashboardReader,
    IStudySessionExportReader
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

    public async Task<PersonalHub.Modules.StudySessions.Application.Contracts.StudySessionDashboardData> GetDashboardDataAsync(
        string userId,
        DateTime weekStartUtc,
        DateTime trendStartUtc,
        DateTime trendEndUtc,
        CancellationToken cancellationToken = default)
    {
        var userSessions = _context.StudySessions.AsNoTracking().Where(session => session.UserId == userId);
        var moduleSummaries = await userSessions
            .GroupBy(session => session.ModuleType)
            .Select(group => new ApplicationStudySessionModuleSummary(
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

    public async Task<IReadOnlyList<StudySessionActivity>> GetByModuleAsync(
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

    public async Task<IReadOnlyList<StudySessionActivity>> GetByModuleSinceAsync(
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

    public Guid Add(StudySessionActivityDraft activity)
    {
        var session = new StudySession
        {
            Id = activity.Id ?? Guid.NewGuid(),
            UserId = activity.UserId,
            ModuleType = ToDomainModule(activity.Module),
            SubjectId = activity.SubjectId,
            SubjectName = activity.SubjectName,
            DurationMinutes = activity.DurationMinutes,
            CorrectCount = activity.CorrectCount,
            IncorrectCount = activity.IncorrectCount,
            EmptyCount = activity.EmptyCount,
            TotalCount = activity.TotalCount,
            StartPage = activity.StartPage,
            EndPage = activity.EndPage,
            ReadingCycleNumber = activity.ReadingCycleNumber,
            Notes = activity.Notes,
            SourceRecordId = activity.SourceRecordId,
            PlanBlockId = activity.PlanBlockId,
            CreatedAt = activity.CreatedAt ?? DateTime.UtcNow
        };

        _context.StudySessions.Add(session);
        return session.Id;
    }

    async Task<StudySessionActivity?> IStudySessionActivityWriter.GetBySourceAsync(
        string userId,
        Guid sourceRecordId,
        CancellationToken cancellationToken = default)
    {
        var session = await _context.StudySessions
            .AsNoTracking()
            .FirstOrDefaultAsync(
                item => item.UserId == userId && item.SourceRecordId == sourceRecordId,
                cancellationToken);

        return session is null ? null : ToContract(session);
    }

    public async Task UpdateSportSessionAsync(
        string userId,
        Guid sourceRecordId,
        string branch,
        int durationMinutes,
        string? notes,
        DateTime sessionDate,
        DateTime updatedAt,
        CancellationToken cancellationToken = default)
    {
        var session = await _context.StudySessions.FirstOrDefaultAsync(
            item => item.UserId == userId && item.SourceRecordId == sourceRecordId,
            cancellationToken);

        if (session is null)
        {
            var newSession = StudySession.ForSport(
                userId,
                sourceRecordId,
                branch,
                durationMinutes,
                notes,
                sessionDate,
                updatedAt);
            _context.StudySessions.Add(newSession);
            return;
        }

        session.MirrorSport(sourceRecordId, branch, durationMinutes, notes, sessionDate, updatedAt);
    }

    public async Task RemoveBySourceAsync(
        string userId,
        Guid sourceRecordId,
        CancellationToken cancellationToken = default)
    {
        var session = await _context.StudySessions.FirstOrDefaultAsync(
            item => item.UserId == userId && item.SourceRecordId == sourceRecordId,
            cancellationToken);

        if (session is not null)
            _context.StudySessions.Remove(session);
    }

    async Task<IReadOnlyList<StudySessionActivity>> IBookReadingSessionReader.GetReadingsAsync(
        string userId,
        string bookId,
        int readingCycleNumber,
        CancellationToken cancellationToken)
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

    async Task<IReadOnlyList<StudySessionActivity>> IStudySessionGoalProgressReader.GetAllAsync(
        string userId,
        CancellationToken cancellationToken)
    {
        var sessions = await _context.StudySessions
            .AsNoTracking()
            .Where(session => session.UserId == userId)
            .OrderByDescending(session => session.CreatedAt)
            .ToListAsync(cancellationToken);

        return sessions.Select(ToContract).ToArray();
    }

    async Task<PersonalHub.Modules.StudySessions.Contracts.StudySessionDashboardData>
        IStudySessionDashboardReader.GetDashboardDataAsync(
            string userId,
            DateTime weekStartUtc,
            DateTime trendStartUtc,
            DateTime trendEndUtc,
            CancellationToken cancellationToken)
    {
        var dashboardData = await GetDashboardDataAsync(
            userId,
            weekStartUtc,
            trendStartUtc,
            trendEndUtc,
            cancellationToken);

        return new PersonalHub.Modules.StudySessions.Contracts.StudySessionDashboardData(
            dashboardData.ModuleSummaries
                .Select(summary => new PersonalHub.Modules.StudySessions.Contracts.StudySessionModuleSummary(
                    ToContractModule(summary.ModuleType),
                    summary.TotalMinutes,
                    summary.SessionCount))
                .ToArray(),
            dashboardData.RecentSessions.Select(ToContract).ToArray(),
            dashboardData.TrendSessions.Select(ToContract).ToArray(),
            dashboardData.ActivityInstants,
            dashboardData.CurrentWeekMinutes);
    }

    async Task<IReadOnlyList<StudySessionActivity>> IStudySessionExportReader.GetAllAsync(
        string userId,
        CancellationToken cancellationToken)
    {
        var sessions = await _context.StudySessions
            .AsNoTracking()
            .Where(session => session.UserId == userId)
            .OrderByDescending(session => session.CreatedAt)
            .ToListAsync(cancellationToken);

        return sessions.Select(ToContract).ToArray();
    }

    private static StudySessionActivity ToContract(StudySession session) =>
        new(
            session.Id,
            session.UserId,
            ToContractModule(session.ModuleType),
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
        module switch
        {
            StudySessionModule.Exam => ModuleType.Exam,
            StudySessionModule.Library => ModuleType.Library,
            StudySessionModule.Language => ModuleType.Language,
            StudySessionModule.Sports => ModuleType.Sports,
            StudySessionModule.Islam => ModuleType.Islam,
            StudySessionModule.Tech => ModuleType.Tech,
            StudySessionModule.Health => ModuleType.Health,
            _ => throw new ArgumentOutOfRangeException(nameof(module), module, "Unsupported StudySessions module.")
        };

    private static StudySessionModule ToContractModule(ModuleType moduleType) =>
        moduleType switch
        {
            ModuleType.Exam => StudySessionModule.Exam,
            ModuleType.Library => StudySessionModule.Library,
            ModuleType.Language => StudySessionModule.Language,
            ModuleType.Sports => StudySessionModule.Sports,
            ModuleType.Islam => StudySessionModule.Islam,
            ModuleType.Tech => StudySessionModule.Tech,
            ModuleType.Health => StudySessionModule.Health,
            _ => throw new ArgumentOutOfRangeException(nameof(moduleType), moduleType, "Unsupported StudySessions module.")
        };
}
