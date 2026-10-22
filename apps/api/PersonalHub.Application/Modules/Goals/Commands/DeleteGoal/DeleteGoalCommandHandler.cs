using PersonalHub.Application.Abstractions;
using PersonalHub.Application.Modules.Goals.Abstractions;

namespace PersonalHub.Application.Modules.Goals.Commands.DeleteGoal;

public sealed class DeleteGoalCommandHandler(IGoalRepository goalRepository, IUnitOfWork unitOfWork)
{
    public async Task HandleAsync(DeleteGoalCommand command, CancellationToken cancellationToken = default)
    {
        var goal = await goalRepository.GetByIdAsync(command.GoalId, command.UserId, cancellationToken)
            ?? throw new KeyNotFoundException($"Goal {command.GoalId} not found.");
        goalRepository.Remove(goal);
        await unitOfWork.SaveChangesAsync(cancellationToken);
    }
}
