using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Domain.Health;
using PersonalHub.Modules.Health.Application.Abstractions;

namespace PersonalHub.Modules.Health.Application.Commands.UpdateStepGoal;

internal sealed class UpdateStepGoalCommandHandler(
    IHealthRepository repository,
    IHealthUnitOfWork unitOfWork) : ICommandHandler<UpdateStepGoalCommand, int>
{
    public async Task<int> HandleAsync(
        UpdateStepGoalCommand command,
        CancellationToken cancellationToken = default)
    {
        var settings = await repository.GetSettingsAsync(
            command.UserId,
            cancellationToken);

        if (settings is null)
        {
            var newSettings = HealthSettings.Create(
                HealthSettingsId.New(),
                command.UserId,
                command.StepGoal);

            repository.Add(newSettings);
        }
        else
        {
            settings.UpdateStepGoal(command.StepGoal);
        }

        await unitOfWork.SaveChangesAsync(cancellationToken);
        return command.StepGoal;
    }
}
