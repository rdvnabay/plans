using FluentValidation;
using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Domain.Islam;
using PersonalHub.Modules.Islam.Application.Abstractions;
using PersonalHub.Modules.Islam.Application.Contracts;

namespace PersonalHub.Modules.Islam.Application.Commands.RecordQuranReadingProgress;

public sealed class RecordQuranReadingProgressCommandHandler(
    IQuranReadingProgressRepository repository,
    IUnitOfWork unitOfWork,
    IValidator<RecordQuranReadingProgressCommand> validator)
{
    public async Task<QuranReadingProgressDayDto> HandleAsync(
        RecordQuranReadingProgressCommand command,
        CancellationToken cancellationToken = default)
    {
        await validator.ValidateAndThrowAsync(command, cancellationToken).ConfigureAwait(false);

        var records = await repository.GetAllAsync(command.UserId, cancellationToken);
        var existing = await repository.GetByDateAsync(command.UserId, command.Request.Date, cancellationToken);
        var previous = records
            .Where(item => item.Date < command.Request.Date)
            .OrderBy(item => item.Date)
            .LastOrDefault();

        if (existing is not null)
        {
            var startPage = previous is null
                || previous.LastPage == QuranReadingProgressDay.TotalPages
                || previous.KhatmNumber != existing.KhatmNumber
                    ? 0
                    : previous.LastPage;

            existing.UpdateProgress(startPage, command.Request.LastPage);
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
                Guid.CreateVersion7(),
                command.UserId,
                khatmNumber,
                command.Request.Date,
                startPage,
                command.Request.LastPage);

            repository.Add(existing);
        }

        await unitOfWork.SaveChangesAsync(cancellationToken);

        return new QuranReadingProgressDayDto(
            existing.Id,
            existing.Date,
            existing.KhatmNumber,
            existing.StartPage,
            existing.LastPage);
    }
}
