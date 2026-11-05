using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.Modules.Goals.Application.Abstractions;
using PersonalHub.Modules.Goals.Application.Contracts;
using PersonalHub.Modules.Goals.Application.Internal;
using PersonalHub.Modules.Goals.Application.Mapping;

namespace PersonalHub.Modules.Goals.Application.Queries.GetGoal;

public sealed class GetGoalQueryHandler(IGoalRepository goalRepository, GoalProgressSourceReader progressSources, TimeProvider timeProvider)
{
    public async Task<GoalDto> HandleAsync(GetGoalQuery query, CancellationToken cancellationToken = default)
    {
        var goal = await goalRepository.GetByIdAsync(query.GoalId, query.UserId, cancellationToken)
            ?? throw new UseCaseException(GoalsErrors.GoalNotFound);
        var sources = await progressSources.ReadAsync(query.UserId, cancellationToken);
        return GoalProgressProjection.ToDto(goal, sources, timeProvider);
    }
}
