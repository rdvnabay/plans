using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Domain.Health;
using PersonalHub.Modules.Health.Application.Abstractions;

namespace PersonalHub.Modules.Health.Application.Commands.UpdateStepGoal;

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
