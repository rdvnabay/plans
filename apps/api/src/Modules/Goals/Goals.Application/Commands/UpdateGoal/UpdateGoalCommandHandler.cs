using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.Goals.Application.Abstractions;
using PersonalHub.Modules.Goals.Application.Contracts;
using PersonalHub.Modules.Goals.Application.Internal;
using PersonalHub.Modules.Goals.Application.Mapping;

namespace PersonalHub.Modules.Goals.Application.Commands.UpdateGoal;

public sealed class UpdateGoalCommandHandler(IGoalRepository goalRepository, IUnitOfWork unitOfWork, GoalProgressSourceReader progressSources, TimeProvider timeProvider)
{
    public async Task<GoalDto> HandleAsync(UpdateGoalCommand command, CancellationToken cancellationToken = default)
    {
        var goal = await goalRepository.GetByIdAsync(command.GoalId, command.UserId, cancellationToken)
            ?? throw new KeyNotFoundException($"Goal {command.GoalId} not found.");
        goal.Update(command.Request.Title, GoalCanonicalValues.PeriodType(command.Request.PeriodType), command.Request.TargetMinutes);
        await unitOfWork.SaveChangesAsync(cancellationToken);

        var sources = await progressSources.ReadAsync(command.UserId, cancellationToken);
        return GoalProgressProjection.ToDto(goal, sources, timeProvider);
    }
}
