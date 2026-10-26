using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.Islam.Application.Abstractions;

namespace PersonalHub.Modules.Islam.Application.Commands.DeleteQuranReadingProgress;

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
