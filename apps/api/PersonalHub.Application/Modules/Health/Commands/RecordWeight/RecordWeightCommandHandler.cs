using PersonalHub.Application.Abstractions;
using PersonalHub.Application.Modules.Health.Abstractions;
using PersonalHub.Application.Modules.Health.Contracts;
using PersonalHub.Domain.Health;

namespace PersonalHub.Application.Modules.Health.Commands.RecordWeight;

public sealed class RecordWeightCommandHandler(IHealthRepository repository, IUnitOfWork unitOfWork)
{
    public async Task<RecordedWeightDto> HandleAsync(RecordWeightCommand command, CancellationToken cancellationToken = default)
    {
        var request = command.Request;
        var weight = WeightMeasurement.Record(command.UserId, request.MeasuredAt, request.WeightKg, request.Note);
        repository.Add(weight);
        await unitOfWork.SaveChangesAsync(cancellationToken);
        return new RecordedWeightDto(weight.Id, weight.MeasuredAt, weight.WeightKg, weight.Note);
    }
}
