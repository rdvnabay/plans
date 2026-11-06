using PersonalHub.BuildingBlocks.Application;
using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.Domain.Health;
using PersonalHub.Modules.Health.Application.Abstractions;

namespace PersonalHub.Modules.Health.Application.Commands.DeleteDailySteps;

internal sealed class DeleteDailyStepsCommandHandler(
    IHealthRepository repository,
    IHealthUnitOfWork unitOfWork) : ICommandHandler<DeleteDailyStepsCommand>
{
    public async Task HandleAsync(
        DeleteDailyStepsCommand command,
        CancellationToken cancellationToken = default)
    {
        var steps = await repository.GetOwnedStepsAsync(
            command.UserId,
            new DailyStepCountId(command.StepsId),
            cancellationToken)
            ?? throw new UseCaseException(HealthErrors.DailyStepsNotFound);

        repository.Remove(steps);
        await unitOfWork.SaveChangesAsync(cancellationToken);
    }
}
