using PersonalHub.BuildingBlocks.Application;
using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.Domain.Goals.Abstractions;

namespace PersonalHub.Modules.Goals.Application.Commands.DeleteGoal;

public sealed class DeleteGoalCommandHandler
{
    private readonly IGoalAggregateRepository _goalRepository;
    private readonly IUnitOfWork _unitOfWork;

    internal DeleteGoalCommandHandler(IGoalAggregateRepository goalRepository, IUnitOfWork unitOfWork)
    {
        _goalRepository = goalRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task HandleAsync(DeleteGoalCommand command, CancellationToken cancellationToken = default)
    {
        var goal = await _goalRepository.GetTrackedByIdAsync(command.GoalId, command.UserId, cancellationToken)
            ?? throw new UseCaseException(GoalsErrors.GoalNotFound);

        _goalRepository.Remove(goal);
        await _unitOfWork.SaveChangesAsync(cancellationToken);
    }
}
