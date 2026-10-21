using PersonalHub.Application.Abstractions;
using PersonalHub.Application.Modules.Islam.Abstractions;

namespace PersonalHub.Application.Modules.Islam.Commands.DeleteQuranReadingProgress;

public sealed class DeleteQuranReadingProgressCommandHandler(IQuranReadingProgressRepository repository, IUnitOfWork unitOfWork)
{
    public async Task<bool> HandleAsync(DeleteQuranReadingProgressCommand command, CancellationToken cancellationToken = default)
    {
        var record = await repository.GetByIdAsync(command.UserId, command.ReadingId, cancellationToken);
        if (record is null) return false;
        repository.Remove(record);
        await unitOfWork.SaveChangesAsync(cancellationToken);
        return true;
    }
}
