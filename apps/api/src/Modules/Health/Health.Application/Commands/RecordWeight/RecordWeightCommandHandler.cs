using FluentValidation;
using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Domain.Health;
using PersonalHub.Modules.Health.Application.Abstractions;
using PersonalHub.Modules.Health.Application.Contracts;

namespace PersonalHub.Modules.Health.Application.Commands.RecordWeight;

public sealed class RecordWeightCommandHandler(IHealthRepository repository, IUnitOfWork unitOfWork, IValidator<RecordWeightCommand> validator)
{
    public async Task<RecordedWeightDto> HandleAsync(
        RecordWeightCommand command,
        CancellationToken cancellationToken = default)
    {
        await validator.ValidateAndThrowAsync(command, cancellationToken).ConfigureAwait(false);

        var weight = WeightMeasurement.Record(
            Guid.CreateVersion7(),
            command.UserId,
            command.MeasuredAt,
            command.WeightKg,
            command.Note);

        repository.Add(weight);
        await unitOfWork.SaveChangesAsync(cancellationToken);

        return new RecordedWeightDto(weight.Id, weight.MeasuredAt, weight.WeightKg, weight.Note);
    }
}
