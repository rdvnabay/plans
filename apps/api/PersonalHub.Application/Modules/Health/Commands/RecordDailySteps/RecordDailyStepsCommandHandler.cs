using PersonalHub.Application.Abstractions;
using PersonalHub.Application.Modules.Health.Abstractions;
using PersonalHub.Domain.Health;

namespace PersonalHub.Application.Modules.Health.Commands.RecordDailySteps;

/// <summary>One entry per day: recording again overwrites that day's count.</summary>
public sealed class RecordDailyStepsCommandHandler(IHealthRepository repository, IUnitOfWork unitOfWork)
{
    public async Task HandleAsync(RecordDailyStepsCommand command, CancellationToken cancellationToken = default)
    {
        var request = command.Request;
        var entry = await repository.GetStepsForDayAsync(command.UserId, request.Date, cancellationToken);
        if (entry is null)
            repository.Add(DailyStepCount.Record(command.UserId, request.Date, request.Steps));
        else
            entry.Update(request.Steps);
        await unitOfWork.SaveChangesAsync(cancellationToken);
    }
}
