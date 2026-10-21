using PersonalHub.Application.Abstractions;
using PersonalHub.Application.Modules.Activity.Abstractions;
using PersonalHub.Application.Modules.Sports.Abstractions;

namespace PersonalHub.Application.Modules.Goals.Internal;

/// <summary>Reads what every goal handler needs to calculate progress for a user.</summary>
public sealed class GoalProgressSourceReader(
    IStudySessionRepository sessionRepository,
    ISportRepository sportRepository,
    IUserTimeZoneProvider timeZoneProvider)
{
    public async Task<GoalProgressSources> ReadAsync(string userId, CancellationToken cancellationToken = default)
    {
        var sessions = await sessionRepository.GetAllAsync(userId, cancellationToken);
        var sportSessions = await sportRepository.GetAllSessionsAsync(userId, cancellationToken);
        var timeZoneId = await timeZoneProvider.GetTimeZoneIdAsync(userId, cancellationToken);
        return new GoalProgressSources(sessions.ToList(), sportSessions.ToList(), timeZoneId);
    }
}
