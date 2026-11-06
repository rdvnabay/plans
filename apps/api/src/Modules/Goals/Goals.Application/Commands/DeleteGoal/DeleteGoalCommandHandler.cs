using PersonalHub.BuildingBlocks.Application;
using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.Domain.Abstractions;

namespace PersonalHub.Modules.Goals.Application.Commands.DeleteGoal;

internal sealed class DeleteGoalCommandHandler(
    IGoalAggregateRepository goalRepository,
    IUnitOfWork unitOfWork) : ICommandHandler<DeleteGoalCommand>
{
    public async Task HandleAsync(
        DeleteGoalCommand command,
        CancellationToken cancellationToken = default)
    {
        var goal = await goalRepository.GetTrackedByIdAsync(command.GoalId, command.UserId, cancellationToken)
            ?? throw new UseCaseException(GoalsErrors.GoalNotFound);

        goalRepository.Remove(goal);
        await unitOfWork.SaveChangesAsync(cancellationToken);
    }
}
