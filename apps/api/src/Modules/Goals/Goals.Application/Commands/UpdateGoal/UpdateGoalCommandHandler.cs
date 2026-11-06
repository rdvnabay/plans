using PersonalHub.BuildingBlocks.Application;
using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.Domain.Abstractions;
using PersonalHub.Domain.Goals;
using PersonalHub.Modules.Goals.Application.Abstractions;
using PersonalHub.Modules.Goals.Application.Contracts;
using PersonalHub.Modules.Goals.Application.Internal;
using PersonalHub.Modules.Goals.Application.Mapping;

namespace PersonalHub.Modules.Goals.Application.Commands.UpdateGoal;

internal sealed class UpdateGoalCommandHandler(
    IGoalAggregateRepository goalRepository,
    IGoalsUnitOfWork unitOfWork,
    GoalProgressSourceReader progressSources,
    TimeProvider timeProvider) : ICommandHandler<UpdateGoalCommand, GoalDto>
{
    public async Task<GoalDto> HandleAsync(
        UpdateGoalCommand command,
        CancellationToken cancellationToken = default)
    {
        var goal = await goalRepository.GetTrackedByIdAsync(
            new GoalId(command.GoalId),
            command.UserId,
            cancellationToken)
            ?? throw new UseCaseException(GoalsErrors.GoalNotFound);

        goal.Update(command.Title, GoalCanonicalValues.PeriodType(command.PeriodType), command.TargetMinutes);
        await unitOfWork.SaveChangesAsync(cancellationToken);

        var sources = await progressSources.ReadAsync(command.UserId, cancellationToken);
        return GoalProgressProjection.ToDto(goal, sources, timeProvider);
    }
}
