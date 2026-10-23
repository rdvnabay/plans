using PersonalHub.Application.Abstractions;
using PersonalHub.Application.Modules.Health.Abstractions;

namespace PersonalHub.Application.Modules.Health.Commands.DeleteDailySteps;

public sealed class DeleteDailyStepsCommandHandler(IHealthRepository repository, IUnitOfWork unitOfWork)
{
    public async Task HandleAsync(DeleteDailyStepsCommand command, CancellationToken cancellationToken = default)
    {
        var steps = await repository.GetOwnedStepsAsync(command.UserId, command.StepsId, cancellationToken)
            ?? throw new KeyNotFoundException($"Daily steps not found: {command.StepsId}");
        repository.Remove(steps);
        await unitOfWork.SaveChangesAsync(cancellationToken);
    }
}
