using PersonalHub.Application.Modules.Goals.Abstractions;

namespace PersonalHub.Application.Modules.Goals.Commands.DeleteGoal;

public sealed class DeleteGoalCommandHandler(IGoalRepository goalRepository)
{
    public async Task HandleAsync(DeleteGoalCommand command, CancellationToken cancellationToken = default)
    {
        var goal = await goalRepository.GetByIdAsync(command.GoalId, command.UserId, cancellationToken)
            ?? throw new KeyNotFoundException($"Goal {command.GoalId} not found.");
        await goalRepository.DeleteAsync(goal.Id, command.UserId, cancellationToken);
    }
}
