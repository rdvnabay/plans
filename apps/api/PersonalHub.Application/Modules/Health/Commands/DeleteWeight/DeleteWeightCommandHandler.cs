using PersonalHub.Application.Abstractions;
using PersonalHub.Application.Modules.Health.Abstractions;

namespace PersonalHub.Application.Modules.Health.Commands.DeleteWeight;

public sealed class DeleteWeightCommandHandler(IHealthRepository repository, IUnitOfWork unitOfWork)
{
    public async Task HandleAsync(DeleteWeightCommand command, CancellationToken cancellationToken = default)
    {
        var weight = await repository.GetOwnedWeightAsync(command.UserId, command.WeightId, cancellationToken)
            ?? throw new KeyNotFoundException("Kilo ölçümü bulunamadı.");
        repository.Remove(weight);
        await unitOfWork.SaveChangesAsync(cancellationToken);
    }
}
