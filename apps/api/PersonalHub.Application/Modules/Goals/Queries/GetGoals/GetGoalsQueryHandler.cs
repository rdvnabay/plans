using PersonalHub.Application.Abstractions;
using PersonalHub.Application.Interfaces;
using PersonalHub.Application.Modules.Activity;
using PersonalHub.Application.Modules.Goals.Abstractions;
using PersonalHub.Application.Modules.Goals.Contracts;
using PersonalHub.Application.Modules.Goals.Mapping;
using PersonalHub.Domain.Enums;

namespace PersonalHub.Application.Modules.Goals.Queries.GetGoals;

public sealed class GetGoalsQueryHandler(IGoalRepository goalRepository, IStudySessionRepository sessionRepository, ISportRepository sportRepository, TimeProvider timeProvider, IUserTimeZoneProvider timeZoneProvider)
{
    public async Task<GoalListResponse> HandleAsync(GetGoalsQuery query, CancellationToken cancellationToken = default)
    {
        var goals = await goalRepository.GetByUserIdAsync(query.UserId, cancellationToken);
        var sessions = (await sessionRepository.GetAllAsync(query.UserId, cancellationToken)).ToList();
        var sportSessions = (await sportRepository.GetAllSessionsAsync(query.UserId, cancellationToken)).ToList();
        var timeZoneId = await timeZoneProvider.GetTimeZoneIdAsync(query.UserId, cancellationToken);
        var goalDtos = goals.Select(goal => GoalProgressProjection.ToDto(goal, sessions, sportSessions, timeProvider, timeZoneId)).ToList();

        return new GoalListResponse(goalDtos, goalDtos.Count, goalDtos.Count(goal => goal.IsCompleted));
    }
}
