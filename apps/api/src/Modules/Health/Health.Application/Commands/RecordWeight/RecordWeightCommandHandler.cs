using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Domain.Health;
using PersonalHub.Modules.Health.Application.Abstractions;
using PersonalHub.Modules.Health.Application.Contracts;

namespace PersonalHub.Modules.Health.Application.Commands.RecordWeight;

internal sealed class RecordWeightCommandHandler(
    IHealthRepository repository,
    IHealthUnitOfWork unitOfWork) : ICommandHandler<RecordWeightCommand, RecordedWeightDto>
{
    public async Task<RecordedWeightDto> HandleAsync(
        RecordWeightCommand command,
        CancellationToken cancellationToken = default)
    {
        var weight = WeightMeasurement.Record(
            WeightMeasurementId.New(),
            command.UserId,
            command.MeasuredAt,
            command.WeightKg,
            command.Note);

        repository.Add(weight);
        await unitOfWork.SaveChangesAsync(cancellationToken);

        return new RecordedWeightDto(
            weight.Id.Value,
            weight.MeasuredAt,
            weight.WeightKg,
            weight.Note);
    }
}
