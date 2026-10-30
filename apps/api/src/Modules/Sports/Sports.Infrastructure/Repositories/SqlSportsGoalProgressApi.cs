using PersonalHub.Modules.Sports.Application.Abstractions;
using PersonalHub.Modules.Sports.Contracts;

namespace PersonalHub.Modules.Sports.Infrastructure.Repositories;

internal sealed class SqlSportsGoalProgressApi(ISportRepository sportRepository) : ISportsGoalProgressApi
{
    public async Task<IReadOnlyCollection<GoalSportSession>> GetSessionsAsync(string userId, CancellationToken cancellationToken = default)
    {
        var sessions = await sportRepository.GetAllSessionsAsync(userId, cancellationToken);
        return sessions.Select(session => new GoalSportSession(session.UserId, session.DurationMinutes, session.SessionDate)).ToArray();
    }
}
