using PersonalHub.Domain.StudySessions;

namespace PersonalHub.Application.Modules.Activity.Contracts;

public sealed record StudySessionDashboardData(
    IReadOnlyList<StudySessionModuleSummary> ModuleSummaries,
    IReadOnlyList<StudySession> RecentSessions,
    IReadOnlyList<StudySession> TrendSessions,
    IReadOnlyList<DateTime> ActivityInstants,
    int CurrentWeekMinutes);
