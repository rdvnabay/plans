namespace PersonalHub.Modules.StudySessions.Contracts;

/// <summary>
/// Supplies the dashboard-specific aggregate read model.
/// </summary>
public interface IStudySessionDashboardReader
{
    Task<StudySessionDashboardData> GetDashboardDataAsync(
        string userId,
        DateTime weekStartUtc,
        DateTime trendStartUtc,
        DateTime trendEndUtc,
        CancellationToken cancellationToken = default);
}
