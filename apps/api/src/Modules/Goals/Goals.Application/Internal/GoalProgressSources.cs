using PersonalHub.Modules.Sports.Contracts;
using PersonalHub.Modules.StudySessions.Contracts;

namespace PersonalHub.Modules.Goals.Application.Internal;

/// <summary>A user's recorded sessions and time zone, from which goal progress is calculated.</summary>
public sealed record GoalProgressSources(
    IReadOnlyCollection<GoalStudySessionRecord> Sessions,
    IReadOnlyCollection<GoalSportSession> SportSessions,
    string TimeZoneId);
