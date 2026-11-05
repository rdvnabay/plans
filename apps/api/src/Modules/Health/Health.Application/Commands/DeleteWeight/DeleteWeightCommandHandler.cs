using PersonalHub.BuildingBlocks.Application;
using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.Modules.Health.Application.Abstractions;

namespace PersonalHub.Modules.Health.Application.Commands.DeleteWeight;

public sealed class DeleteWeightCommandHandler(IHealthRepository repository, IUnitOfWork unitOfWork)
{
    public async Task HandleAsync(DeleteWeightCommand command, CancellationToken cancellationToken = default)
    {
        var weight = await repository.GetOwnedWeightAsync(command.UserId, command.WeightId, cancellationToken)
            ?? throw new UseCaseException(HealthErrors.WeightMeasurementNotFound);

        repository.Remove(weight);
        await unitOfWork.SaveChangesAsync(cancellationToken);
    }
}
