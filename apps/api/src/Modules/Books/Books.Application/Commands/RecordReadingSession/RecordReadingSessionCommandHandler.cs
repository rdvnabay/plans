using PersonalHub.BuildingBlocks.Application;
using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.BuildingBlocks.Domain;
using PersonalHub.Domain.Abstractions;
using PersonalHub.Domain.Books;
using PersonalHub.Modules.Books.Application.Abstractions;
using PersonalHub.Modules.Books.Application.Time;

namespace PersonalHub.Modules.Books.Application.Commands.RecordReadingSession;

internal sealed class RecordReadingSessionCommandHandler(
    IBookAggregateRepository bookRepository,
    IBooksActivityRepository activityRepository,
    IBooksUnitOfWork unitOfWork,
    TimeProvider timeProvider) : ICommandHandler<RecordReadingSessionCommand, Guid>
{
    public async Task<Guid> HandleAsync(
        RecordReadingSessionCommand command,
        CancellationToken cancellationToken = default)
    {
        var bookId = new BookId(command.BookId);
        var book = await bookRepository.GetTrackedAsync(
            bookId,
            command.UserId,
            cancellationToken);

        if (book is null)
        {
            throw new UseCaseException(BooksErrors.BookNotFound);
        }

        var readingSessions = (await activityRepository.GetReadingSessionsAsync(
            command.UserId,
            book.Id.Value,
            book.ReadingCycleNumber,
            cancellationToken)).ToList();

        var now = timeProvider.GetUtcNow().UtcDateTime;
        await RecordDailyReadingAsync(
            command,
            book,
            readingSessions,
            now,
            cancellationToken);

        var latestPage = readingSessions
            .OrderBy(session => session.CreatedAt)
            .LastOrDefault()?.EndPage ?? 0;
        book.RecordProgress(
            latestPage,
            now);

        if (!string.IsNullOrWhiteSpace(command.Notes))
        {
            book.AddNote(BookNote.Create(
                BookNoteId.New(),
                book.Id,
                command.Notes,
                book.CurrentPage,
                now));
        }

        await unitOfWork.SaveChangesAsync(cancellationToken);
        return book.Id.Value;
    }

    private async Task RecordDailyReadingAsync(
        RecordReadingSessionCommand command,
        Book book,
        List<BooksActivitySession> readingSessions,
        DateTime now,
        CancellationToken cancellationToken)
    {
        var startPage = command.StartPage ?? book.CurrentPage;
        var endPage = command.EndPage ?? command.NewCurrentPage;
        var sessionDate = command.SessionDate?.UtcDateTime ?? now;
        var timeZoneId = await activityRepository.GetTimeZoneIdAsync(
            command.UserId,
            cancellationToken);
        var sessionDay = BooksTime.LocalDate(
            sessionDate,
            timeZoneId);
        var dailyRecord = readingSessions.FirstOrDefault(session => BooksTime.LocalDate(session.CreatedAt, timeZoneId) == sessionDay);
        if (dailyRecord is null)
        {
            dailyRecord = new BooksActivitySession(
                IdGenerator.New(),
                command.UserId,
                book.Id.ToString(),
                book.Title,
                0,
                startPage,
                endPage,
                book.ReadingCycleNumber,
                command.Notes,
                command.PlanBlockId,
                sessionDate);
            activityRepository.AddReadingSession(dailyRecord);
            readingSessions.Add(dailyRecord);
            return;
        }

        var cumulativeStartPage = dailyRecord.StartPage ?? startPage;
        var updatedRecord = dailyRecord with
        {
            StartPage = cumulativeStartPage,
            EndPage = endPage,
            Notes = string.IsNullOrWhiteSpace(command.Notes) ? null : command.Notes.Trim(),
            PlanBlockId = dailyRecord.PlanBlockId ?? command.PlanBlockId
        };
        var index = readingSessions.FindIndex(session => session.Id == dailyRecord.Id);
        readingSessions[index] = updatedRecord;
        await activityRepository.UpdateReadingSessionAsync(
            updatedRecord,
            cumulativeStartPage,
            endPage,
            command.Notes,
            now,
            command.PlanBlockId,
            cancellationToken);
    }
}
