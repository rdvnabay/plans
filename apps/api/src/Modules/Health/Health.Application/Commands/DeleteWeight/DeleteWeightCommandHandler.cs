using PersonalHub.BuildingBlocks.Application;
using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.Domain.Health;
using PersonalHub.Modules.Health.Application.Abstractions;

namespace PersonalHub.Modules.Health.Application.Commands.DeleteWeight;

internal sealed class DeleteWeightCommandHandler(
    IHealthRepository repository,
    IHealthUnitOfWork unitOfWork) : ICommandHandler<DeleteWeightCommand>
{
    public async Task HandleAsync(
        DeleteWeightCommand command,
        CancellationToken cancellationToken = default)
    {
        var weight = await repository.GetOwnedWeightAsync(
            command.UserId,
            new WeightMeasurementId(command.WeightId),
            cancellationToken)
            ?? throw new UseCaseException(HealthErrors.WeightMeasurementNotFound);

        repository.Remove(weight);
        await unitOfWork.SaveChangesAsync(cancellationToken);
    }
}
