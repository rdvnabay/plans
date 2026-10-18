using PersonalHub.Application.Abstractions;
using PersonalHub.Application.Modules.Activity.Abstractions;
using PersonalHub.Application.Modules.Goals.Abstractions;
using PersonalHub.Application.Modules.Goals.Contracts;
using PersonalHub.Application.Modules.Goals.Mapping;
using PersonalHub.Application.Modules.Sports.Abstractions;

namespace PersonalHub.Application.Modules.Goals.Queries.GetGoal;

public sealed class GetGoalQueryHandler(IGoalRepository goalRepository, IStudySessionRepository sessionRepository, ISportRepository sportRepository, TimeProvider timeProvider, IUserTimeZoneProvider timeZoneProvider)
{
    public async Task<GoalDto> HandleAsync(GetGoalQuery query, CancellationToken cancellationToken = default)
    {
        var goal = await goalRepository.GetByIdAsync(query.GoalId, query.UserId, cancellationToken)
            ?? throw new KeyNotFoundException($"Goal {query.GoalId} not found.");
        var sessions = await sessionRepository.GetAllAsync(query.UserId, cancellationToken);
        var sportSessions = await sportRepository.GetAllSessionsAsync(query.UserId, cancellationToken);
        var timeZoneId = await timeZoneProvider.GetTimeZoneIdAsync(query.UserId, cancellationToken);
        return GoalProgressProjection.ToDto(goal, sessions.ToList(), sportSessions.ToList(), timeProvider, timeZoneId);
    }
}
