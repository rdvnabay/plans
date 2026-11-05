using PersonalHub.BuildingBlocks.Application;
using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.Modules.Goals.Application.Abstractions;

namespace PersonalHub.Modules.Goals.Application.Commands.DeleteGoal;

public sealed class DeleteGoalCommandHandler(IGoalRepository goalRepository, IUnitOfWork unitOfWork)
{
    public async Task HandleAsync(DeleteGoalCommand command, CancellationToken cancellationToken = default)
    {
        var goal = await goalRepository.GetByIdAsync(command.GoalId, command.UserId, cancellationToken)
            ?? throw new UseCaseException(GoalsErrors.GoalNotFound);
        goalRepository.Remove(goal);
        await unitOfWork.SaveChangesAsync(cancellationToken);
    }
}
