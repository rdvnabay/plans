using PersonalHub.Application.DTOs;
using PersonalHub.Application.Interfaces;
using PersonalHub.Application.Modules.Goals;
using PersonalHub.Domain.Enums;

namespace PersonalHub.Application.Modules.Goals.Queries.GetGoals;

public sealed class GetGoalsQueryHandler(IGoalRepository goalRepository, IStudySessionRepository sessionRepository)
{
    public async Task<GoalListResponse> HandleAsync(GetGoalsQuery query, CancellationToken cancellationToken = default)
    {
        var goals = await goalRepository.GetByUserIdAsync(query.UserId, cancellationToken);
        var sessions = (await sessionRepository.GetAllAsync(query.UserId, cancellationToken)).ToList();
        var goalDtos = goals.Select(goal => GoalProgressProjection.ToDto(goal, sessions)).ToList();

        return new GoalListResponse(goalDtos, goalDtos.Count, goalDtos.Count(goal => goal.IsCompleted));
    }
}
