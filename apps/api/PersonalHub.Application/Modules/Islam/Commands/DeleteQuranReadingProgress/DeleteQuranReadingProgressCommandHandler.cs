using PersonalHub.Application.Modules.Islam.Abstractions;

namespace PersonalHub.Application.Modules.Islam.Commands.DeleteQuranReadingProgress;

public sealed class DeleteQuranReadingProgressCommandHandler(IQuranReadingProgressRepository repository)
{
    public async Task<bool> HandleAsync(DeleteQuranReadingProgressCommand command, CancellationToken cancellationToken = default)
    {
        var record = await repository.GetByIdAsync(command.UserId, command.ReadingId, cancellationToken);
        if (record is null) return false;
        await repository.DeleteAsync(record, cancellationToken);
        return true;
    }
}
