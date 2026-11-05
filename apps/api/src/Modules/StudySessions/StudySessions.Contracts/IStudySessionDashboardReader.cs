namespace PersonalHub.Modules.StudySessions.Contracts;

/// <summary>Provides dashboard-specific aggregates and recent activity projections.</summary>
public interface IStudySessionDashboardReader
{
    Task<StudySessionDashboardSnapshot> GetDashboardSnapshotAsync(
        string userId,
        DateTime weekStartUtc,
        DateTime trendStartUtc,
        DateTime trendEndUtc,
        CancellationToken cancellationToken = default);
}
