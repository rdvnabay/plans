using PersonalHub.Domain.StudySessions;

namespace PersonalHub.Modules.StudySessions.Application.Contracts;

public sealed record StudySessionDashboardData(
    IReadOnlyList<StudySessionModuleSummary> ModuleSummaries,
    IReadOnlyList<StudySession> RecentSessions,
    IReadOnlyList<StudySession> TrendSessions,
    IReadOnlyList<DateTime> ActivityInstants,
    int CurrentWeekMinutes);
