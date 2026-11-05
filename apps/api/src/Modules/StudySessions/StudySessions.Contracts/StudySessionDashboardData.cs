namespace PersonalHub.Modules.StudySessions.Contracts;

/// <summary>
/// Dashboard read model containing only values required by the host dashboard.
/// </summary>
public sealed record StudySessionDashboardData(
    IReadOnlyList<StudySessionModuleSummary> ModuleSummaries,
    IReadOnlyList<StudySessionActivity> RecentSessions,
    IReadOnlyList<StudySessionActivity> TrendSessions,
    IReadOnlyList<DateTime> ActivityInstants,
    int CurrentWeekMinutes);

public sealed record StudySessionModuleSummary(
    StudySessionModule Module,
    int TotalMinutes,
    int SessionCount);
