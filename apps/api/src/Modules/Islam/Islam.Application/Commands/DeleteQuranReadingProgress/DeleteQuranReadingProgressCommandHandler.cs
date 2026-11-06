using PersonalHub.BuildingBlocks.Application;
using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.Domain.Islam;
using PersonalHub.Modules.Islam.Application.Abstractions;

namespace PersonalHub.Modules.Islam.Application.Commands.DeleteQuranReadingProgress;

internal sealed class DeleteQuranReadingProgressCommandHandler(
    IQuranReadingProgressRepository repository,
    IIslamUnitOfWork unitOfWork) : ICommandHandler<DeleteQuranReadingProgressCommand>
{
    public async Task HandleAsync(
        DeleteQuranReadingProgressCommand command,
        CancellationToken cancellationToken = default)
    {
        var record = await repository.GetByIdAsync(command.UserId, new QuranReadingProgressDayId(command.ReadingId), cancellationToken)
            ?? throw new UseCaseException(IslamErrors.QuranReadingProgressNotFound);

        repository.Remove(record);
        await unitOfWork.SaveChangesAsync(cancellationToken);
    }
}
