using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Domain.Health;
using PersonalHub.Modules.Health.Application.Abstractions;

namespace PersonalHub.Modules.Health.Application.Commands.RecordDailySteps;

/// <summary>One entry per day: recording again overwrites that day's count.</summary>
internal sealed class RecordDailyStepsCommandHandler(
    IHealthRepository repository,
    IHealthUnitOfWork unitOfWork) : ICommandHandler<RecordDailyStepsCommand>
{
    public async Task HandleAsync(
        RecordDailyStepsCommand command,
        CancellationToken cancellationToken = default)
    {
        var entry = await repository.GetStepsForDayAsync(
            command.UserId,
            command.Date,
            cancellationToken);

        if (entry is null)
        {
            var newEntry = DailyStepCount.Record(
                DailyStepCountId.New(),
                command.UserId,
                command.Date,
                command.Steps);

            repository.Add(newEntry);
        }
        else
        {
            entry.Update(command.Steps);
        }

        await unitOfWork.SaveChangesAsync(cancellationToken);
    }
}
