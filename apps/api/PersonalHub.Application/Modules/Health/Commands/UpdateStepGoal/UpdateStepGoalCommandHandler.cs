using PersonalHub.Application.Abstractions;
using PersonalHub.Application.Modules.Health.Abstractions;
using PersonalHub.Domain.Health;

namespace PersonalHub.Application.Modules.Health.Commands.UpdateStepGoal;

public sealed class UpdateStepGoalCommandHandler(IHealthRepository repository, IUnitOfWork unitOfWork)
{
    public async Task<int> HandleAsync(UpdateStepGoalCommand command, CancellationToken cancellationToken = default)
    {
        var settings = await repository.GetSettingsAsync(command.UserId, cancellationToken);
        if (settings is null)
            repository.Add(HealthSettings.Create(command.UserId, command.StepGoal));
        else
            settings.UpdateStepGoal(command.StepGoal);
        await unitOfWork.SaveChangesAsync(cancellationToken);
        return command.StepGoal;
    }
}
