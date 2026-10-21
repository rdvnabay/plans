using PersonalHub.Application.Abstractions;
using PersonalHub.Application.Modules.Activity.Abstractions;
using PersonalHub.Application.Modules.Books.Abstractions;
using PersonalHub.Application.Modules.Books.Contracts;
using PersonalHub.Application.Modules.Books.Queries.GetBookById;
using PersonalHub.Application.Time;
using PersonalHub.Domain.Books;
using PersonalHub.Domain.SharedKernel;
using PersonalHub.Domain.StudySessions;

namespace PersonalHub.Application.Modules.Books.Commands.RecordReadingSession;

public sealed class RecordReadingSessionCommandHandler(
    IBookRepository bookRepository,
    IStudySessionRepository sessionRepository,
    IUnitOfWork unitOfWork,
    GetBookByIdQueryHandler getBookByIdHandler,
    UserClock clock)
{
    public async Task<BookDetailDto> HandleAsync(RecordReadingSessionCommand command, CancellationToken cancellationToken = default)
    {
        var book = await bookRepository.GetByIdAsync(command.BookId, command.UserId, cancellationToken)
            ?? throw new KeyNotFoundException($"Book not found: {command.BookId}");

        var readingSessions = await sessionRepository.GetReadingsAsync(command.UserId, book.Id.ToString(), book.ReadingCycleNumber, cancellationToken);
        await RecordDailyReadingAsync(command, book, readingSessions, cancellationToken);

        var latestPage = readingSessions
            .OrderBy(session => session.CreatedAt)
            .LastOrDefault()?.EndPage ?? 0;
        book.RecordProgress(latestPage);

        if (!string.IsNullOrWhiteSpace(command.Request.Notes))
        {
            bookRepository.AddNote(new BookNote
            {
                BookId = book.Id,
                Content = command.Request.Notes.Trim(),
                PageNumber = book.CurrentPage
            });
        }

        await unitOfWork.SaveChangesAsync(cancellationToken);
        return await getBookByIdHandler.HandleAsync(new GetBookByIdQuery(command.UserId, book.Id), cancellationToken);
    }

    /// <summary>
    /// Keeps one cumulative reading record per book and day, where the day is the user's local calendar day.
    /// A new record is added to <paramref name="readingSessions"/>; an existing one is changed in place (tracked).
    /// </summary>
    private async Task RecordDailyReadingAsync(
        RecordReadingSessionCommand command,
        Book book,
        List<StudySession> readingSessions,
        CancellationToken cancellationToken)
    {
        var request = command.Request;
        var startPage = request.StartPage ?? book.CurrentPage;
        var endPage = request.EndPage ?? request.NewCurrentPage;
        var now = clock.UtcNow();
        var sessionDate = request.SessionDate?.UtcDateTime ?? now;
        var timeZoneId = await clock.GetTimeZoneIdAsync(command.UserId, cancellationToken);
        var sessionDay = PersonalHubTime.LocalDate(sessionDate, timeZoneId);
        var dailyRecord = readingSessions.FirstOrDefault(session => PersonalHubTime.LocalDate(session.CreatedAt, timeZoneId) == sessionDay);
        if (dailyRecord is null)
        {
            dailyRecord = new StudySession
            {
                UserId = command.UserId,
                ModuleType = ModuleType.Library,
                SubjectId = book.Id.ToString(),
                SubjectName = book.Title,
                DurationMinutes = 0,
                StartPage = startPage,
                EndPage = endPage,
                ReadingCycleNumber = book.ReadingCycleNumber,
                Notes = request.Notes,
                PlanBlockId = request.PlanBlockId,
                CreatedAt = sessionDate
            };
            sessionRepository.Add(dailyRecord);
            readingSessions.Add(dailyRecord);
            return;
        }

        // Repeated saves for that date must retain the first starting page.
        var cumulativeStartPage = dailyRecord.StartPage ?? startPage;
        dailyRecord.UpdateReadingProgress(cumulativeStartPage, endPage, request.Notes, now);
        // Günün okuma kaydı tektir; ilk bağlanan plan korunur.
        dailyRecord.PlanBlockId ??= request.PlanBlockId;
    }
}
