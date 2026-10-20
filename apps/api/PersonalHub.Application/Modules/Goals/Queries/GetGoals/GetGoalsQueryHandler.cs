using PersonalHub.Application.Modules.Goals.Abstractions;
using PersonalHub.Application.Modules.Goals.Contracts;
using PersonalHub.Application.Modules.Goals.Internal;
using PersonalHub.Application.Modules.Goals.Mapping;

namespace PersonalHub.Application.Modules.Goals.Queries.GetGoals;

public sealed class GetGoalsQueryHandler(IGoalRepository goalRepository, GoalProgressSourceReader progressSources, TimeProvider timeProvider)
{
    public async Task<GoalListResponse> HandleAsync(GetGoalsQuery query, CancellationToken cancellationToken = default)
    {
        var goals = await goalRepository.GetByUserIdAsync(query.UserId, cancellationToken);
        var sources = await progressSources.ReadAsync(query.UserId, cancellationToken);
        var goalDtos = goals.Select(goal => GoalProgressProjection.ToDto(goal, sources, timeProvider)).ToList();

        return new GoalListResponse(goalDtos, goalDtos.Count, goalDtos.Count(goal => goal.IsCompleted));
    }
}
