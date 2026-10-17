using PersonalHub.Domain.Entities;
using PersonalHub.Domain.Enums;

namespace PersonalHub.Application.Modules.Activity;

public sealed record StudySessionModuleSummary(ModuleType ModuleType, int TotalMinutes, int SessionCount);

public sealed record StudySessionDashboardData(
    IReadOnlyList<StudySessionModuleSummary> ModuleSummaries,
    IReadOnlyList<StudySession> RecentSessions,
    IReadOnlyList<StudySession> TrendSessions,
    IReadOnlyList<DateTime> ActivityInstants,
    int CurrentWeekMinutes);

/// <summary>
/// Shared activity boundary for session use cases and module read models.
/// </summary>
public interface IStudySessionRepository
{
    Task<IEnumerable<StudySession>> GetAllAsync(string userId, CancellationToken cancellationToken = default);
    /// <summary>[fromUtc, toUtc) aralığındaki kayıtlar, eskiden yeniye.</summary>
    Task<IEnumerable<StudySession>> GetBetweenAsync(string userId, DateTime fromUtc, DateTime toUtc, CancellationToken cancellationToken = default);
    Task<IEnumerable<StudySession>> GetByModuleAsync(string userId, ModuleType moduleType, CancellationToken cancellationToken = default);
    Task<IEnumerable<StudySession>> GetByModuleSinceAsync(string userId, ModuleType moduleType, DateTime sinceUtc, CancellationToken cancellationToken = default);
    Task<StudySessionDashboardData> GetDashboardDataAsync(
        string userId,
        DateTime weekStartUtc,
        DateTime trendStartUtc,
        DateTime trendEndUtc,
        CancellationToken cancellationToken = default);
    Task<StudySession?> GetByIdAsync(Guid id, string userId, CancellationToken cancellationToken = default);
    /// <summary>Bir alan kaydının (ör. spor seansı) günlükteki yansıması.</summary>
    Task<StudySession?> GetBySourceAsync(string userId, Guid sourceRecordId, CancellationToken cancellationToken = default);
    Task AddAsync(StudySession session, CancellationToken cancellationToken = default);
    Task UpdateAsync(StudySession session, string userId, CancellationToken cancellationToken = default);
    Task DeleteAsync(Guid id, string userId, CancellationToken cancellationToken = default);
}
