using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Domain.Books;
using PersonalHub.Modules.Books.Application.Abstractions;
using PersonalHub.Modules.Books.Application.Contracts;
using PersonalHub.Modules.Books.Application.Queries.GetBookById;
using PersonalHub.Modules.Books.Application.Time;

namespace PersonalHub.Modules.Books.Application.Commands.RecordReadingSession;

internal sealed class RecordReadingSessionCommandHandler(
    IBookRepository bookRepository,
    IBooksActivityRepository activityRepository,
    IUnitOfWork unitOfWork,
    GetBookByIdQueryHandler getBookByIdHandler,
    TimeProvider timeProvider)
{
    public async Task<BookDetailDto> HandleAsync(RecordReadingSessionCommand command, CancellationToken cancellationToken = default)
    {
        var book = await bookRepository.GetByIdAsync(command.BookId, command.UserId, cancellationToken)
            ?? throw new KeyNotFoundException($"Book not found: {command.BookId}");

        var readingSessions = (await activityRepository.GetReadingSessionsAsync(command.UserId, book.Id, book.ReadingCycleNumber, cancellationToken)).ToList();
        await RecordDailyReadingAsync(command, book, readingSessions, cancellationToken);

        var latestPage = readingSessions
            .OrderBy(session => session.CreatedAt)
            .LastOrDefault()?.EndPage ?? 0;
        book.RecordProgress(latestPage);

        if (!string.IsNullOrWhiteSpace(command.Notes))
        {
            bookRepository.AddNote(new BookNote
            {
                BookId = book.Id,
                Content = command.Notes.Trim(),
                PageNumber = book.CurrentPage
            });
        }

        await unitOfWork.SaveChangesAsync(cancellationToken);
        return await getBookByIdHandler.HandleAsync(new GetBookByIdQuery(command.UserId, book.Id), cancellationToken);
    }

    private async Task RecordDailyReadingAsync(
        RecordReadingSessionCommand command,
        Book book,
        List<BooksActivitySession> readingSessions,
        CancellationToken cancellationToken)
    {
        var startPage = command.StartPage ?? book.CurrentPage;
        var endPage = command.EndPage ?? command.NewCurrentPage;
        var now = timeProvider.GetUtcNow().UtcDateTime;
        var sessionDate = command.SessionDate?.UtcDateTime ?? now;
        var timeZoneId = await activityRepository.GetTimeZoneIdAsync(command.UserId, cancellationToken);
        var sessionDay = BooksTime.LocalDate(sessionDate, timeZoneId);
        var dailyRecord = readingSessions.FirstOrDefault(session => BooksTime.LocalDate(session.CreatedAt, timeZoneId) == sessionDay);
        if (dailyRecord is null)
        {
            dailyRecord = new BooksActivitySession(
                Guid.NewGuid(), command.UserId, book.Id.ToString(), book.Title, 0,
                startPage, endPage, book.ReadingCycleNumber, command.Notes, command.PlanBlockId, sessionDate);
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
            updatedRecord, cumulativeStartPage, endPage, command.Notes, now, command.PlanBlockId, cancellationToken);
    }
}
