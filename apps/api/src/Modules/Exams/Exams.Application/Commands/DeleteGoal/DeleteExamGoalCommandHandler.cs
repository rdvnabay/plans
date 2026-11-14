using PersonalHub.BuildingBlocks.Application;
using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.Modules.Exams.Application.Abstractions;
using PersonalHub.Modules.Exams.Domain;
using PersonalHub.Modules.Exams.Domain.Abstractions;

namespace PersonalHub.Modules.Exams.Application.Commands.DeleteGoal;

internal sealed class DeleteExamGoalCommandHandler(
    IExamGoalRepository goalRepository,
    IExamsUnitOfWork unitOfWork) : ICommandHandler<DeleteExamGoalCommand>
{
    public async Task HandleAsync(
        DeleteExamGoalCommand command,
        CancellationToken cancellationToken = default)
    {
        var goal = await goalRepository.GetTrackedAsync(command.UserId, new ExamGoalId(command.GoalId), cancellationToken)
            ?? throw new UseCaseException(ExamsErrors.GoalNotFound);

        goalRepository.Remove(goal);
        await unitOfWork.SaveChangesAsync(cancellationToken);
    }
}
