using PersonalHub.Domain.StudySessions;
using PersonalHub.Modules.Sports.Contracts;

namespace PersonalHub.Application.Modules.Goals.Internal;

/// <summary>A user's recorded sessions and time zone, from which goal progress is calculated.</summary>
public sealed record GoalProgressSources(
    IReadOnlyCollection<StudySession> Sessions,
    IReadOnlyCollection<GoalSportSession> SportSessions,
    string TimeZoneId);
