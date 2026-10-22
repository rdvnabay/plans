using PersonalHub.Application.Abstractions;
using PersonalHub.Application.Modules.Goals.Abstractions;
using PersonalHub.Application.Modules.Goals.Contracts;
using PersonalHub.Application.Modules.Goals.Internal;
using PersonalHub.Application.Modules.Goals.Mapping;

namespace PersonalHub.Application.Modules.Goals.Commands.UpdateGoal;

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
