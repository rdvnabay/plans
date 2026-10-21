using PersonalHub.Application.Modules.Goals.Abstractions;
using PersonalHub.Application.Modules.Goals.Contracts;
using PersonalHub.Application.Modules.Goals.Internal;
using PersonalHub.Application.Modules.Goals.Mapping;

namespace PersonalHub.Application.Modules.Goals.Queries.GetGoal;

public sealed class GetGoalQueryHandler(IGoalRepository goalRepository, GoalProgressSourceReader progressSources, TimeProvider timeProvider)
{
    public async Task<GoalDto> HandleAsync(GetGoalQuery query, CancellationToken cancellationToken = default)
    {
        var goal = await goalRepository.GetByIdAsync(query.GoalId, query.UserId, cancellationToken)
            ?? throw new KeyNotFoundException($"Goal {query.GoalId} not found.");
        var sources = await progressSources.ReadAsync(query.UserId, cancellationToken);
        return GoalProgressProjection.ToDto(goal, sources, timeProvider);
    }
}
