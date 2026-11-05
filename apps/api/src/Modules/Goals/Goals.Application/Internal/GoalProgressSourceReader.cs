using PersonalHub.Modules.Goals.Application.Abstractions;
using PersonalHub.Modules.Sports.Contracts;
using PersonalHub.Modules.StudySessions.Contracts;
using PersonalHub.Modules.Users.Contracts;

namespace PersonalHub.Modules.Goals.Application.Internal;

/// <summary>Reads what every goal handler needs to calculate progress for a user.</summary>
public sealed class GoalProgressSourceReader(
    IStudySessionGoalProgressReader sessionReader,
    ISportsGoalProgressApi sportsGoalProgressApi,
    IUserTimeZoneProvider timeZoneProvider)
{
    public async Task<GoalProgressSources> ReadAsync(string userId, CancellationToken cancellationToken = default)
    {
        var sessions = await sessionReader.GetGoalProgressSessionsAsync(userId, cancellationToken);
        var sportSessions = await sportsGoalProgressApi.GetSessionsAsync(userId, cancellationToken);
        var timeZoneId = await timeZoneProvider.GetTimeZoneIdAsync(userId, cancellationToken);
        return new GoalProgressSources(sessions, sportSessions, timeZoneId);
    }
}
