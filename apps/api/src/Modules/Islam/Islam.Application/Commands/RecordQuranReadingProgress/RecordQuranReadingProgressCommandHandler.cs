using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Domain.Islam;
using PersonalHub.Modules.Islam.Application.Abstractions;
using PersonalHub.Modules.Islam.Application.Contracts;

namespace PersonalHub.Modules.Islam.Application.Commands.RecordQuranReadingProgress;

internal sealed class RecordQuranReadingProgressCommandHandler(
    IQuranReadingProgressRepository repository,
    IIslamUnitOfWork unitOfWork) : ICommandHandler<RecordQuranReadingProgressCommand, QuranReadingProgressDayDto>
{
    public async Task<QuranReadingProgressDayDto> HandleAsync(
        RecordQuranReadingProgressCommand command,
        CancellationToken cancellationToken = default)
    {
        var records = await repository.GetAllAsync(command.UserId, cancellationToken);
        var existing = await repository.GetByDateAsync(command.UserId, command.Date, cancellationToken);
        var previous = records
            .Where(item => item.Date < command.Date)
            .OrderBy(item => item.Date)
            .LastOrDefault();

        if (existing is not null)
        {
            var startPage = previous is null
                || previous.LastPage == QuranReadingProgressDay.TotalPages
                || previous.KhatmNumber != existing.KhatmNumber
                    ? 0
                    : previous.LastPage;

            existing.UpdateProgress(startPage, command.LastPage);
        }
        else
        {
            var startsNewKhatm = previous?.LastPage == QuranReadingProgressDay.TotalPages;
            var khatmNumber = previous is null
                ? 1
                : startsNewKhatm
                    ? previous.KhatmNumber + 1
                    : previous.KhatmNumber;
            var startPage = previous is null || startsNewKhatm ? 0 : previous.LastPage;

            existing = QuranReadingProgressDay.Create(
                QuranReadingProgressDayId.New(),
                command.UserId,
                khatmNumber,
                command.Date,
                startPage,
                command.LastPage);

            repository.Add(existing);
        }

        await unitOfWork.SaveChangesAsync(cancellationToken);

        return new QuranReadingProgressDayDto(
            existing.Id.Value,
            existing.Date,
            existing.KhatmNumber,
            existing.StartPage,
            existing.LastPage);
    }
}
