using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.Goals.Application.Abstractions;
using PersonalHub.Modules.Goals.Application.Contracts;
using PersonalHub.Modules.Goals.Application.Internal;
using PersonalHub.Modules.Goals.Application.Mapping;

namespace PersonalHub.Modules.Goals.Application.Queries.GetGoals;

internal sealed class GetGoalsQueryHandler(
    IGoalRepository goalRepository,
    GoalProgressSourceReader progressSources,
    TimeProvider timeProvider) : IQueryHandler<GetGoalsQuery, GoalListResponse>
{
    public async Task<GoalListResponse> HandleAsync(
        GetGoalsQuery query,
        CancellationToken cancellationToken = default)
    {
        var goals = await goalRepository.GetByUserIdAsync(query.UserId, cancellationToken);
        var sources = await progressSources.ReadAsync(query.UserId, cancellationToken);
        var goalDtos = goals.Select(goal => GoalProgressProjection.ToDto(goal, sources, timeProvider)).ToList();

        return new GoalListResponse(goalDtos, goalDtos.Count, goalDtos.Count(goal => goal.IsCompleted));
    }
}
