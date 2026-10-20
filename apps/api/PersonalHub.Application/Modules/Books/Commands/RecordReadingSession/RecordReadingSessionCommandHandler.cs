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
    ITransactionRunner transactionRunner,
    GetBookByIdQueryHandler getBookByIdHandler,
    UserClock clock)
{
    public async Task<BookDetailDto> HandleAsync(RecordReadingSessionCommand command, CancellationToken cancellationToken = default)
    {
        Guid recordedBookId = command.BookId;
        await transactionRunner.ExecuteAsync(async token =>
        {
            var book = await bookRepository.GetByIdAsync(command.BookId, command.UserId, token)
                ?? throw new KeyNotFoundException($"Book not found: {command.BookId}");
            var startPage = command.Request.StartPage ?? book.CurrentPage;
            recordedBookId = book.Id;

            var readingSessions = (await sessionRepository.GetByModuleAsync(command.UserId, ModuleType.Library, token))
                .Where(session => session.SubjectId == book.Id.ToString() && (session.ReadingCycleNumber ?? 1) == book.ReadingCycleNumber)
                .OrderBy(session => session.CreatedAt)
                .ToList();
            var now = clock.UtcNow();
            var sessionDate = command.Request.SessionDate?.UtcDateTime ?? now;
            // One record per book and day, where the day is the user's local calendar day.
            var timeZoneId = await clock.GetTimeZoneIdAsync(command.UserId, token);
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
                    EndPage = command.Request.EndPage ?? command.Request.NewCurrentPage,
                    ReadingCycleNumber = book.ReadingCycleNumber,
                    Notes = command.Request.Notes,
                    PlanBlockId = command.Request.PlanBlockId,
                    CreatedAt = sessionDate
                };
                await sessionRepository.AddAsync(dailyRecord, token);
                readingSessions.Add(dailyRecord);
            }
            else
            {
                // Keep one cumulative page range per book and day. Repeated saves
                // for that date must retain the first starting page.
                var cumulativeStartPage = dailyRecord.StartPage ?? startPage;
                dailyRecord.UpdateReadingProgress(cumulativeStartPage, command.Request.EndPage ?? command.Request.NewCurrentPage, command.Request.Notes, now);
                // Günün okuma kaydı tektir; ilk bağlanan plan korunur.
                dailyRecord.PlanBlockId ??= command.Request.PlanBlockId;
                await sessionRepository.UpdateAsync(dailyRecord, command.UserId, token);
            }

            var latestPage = readingSessions
                .OrderBy(session => session.CreatedAt)
                .LastOrDefault()?.EndPage ?? 0;
            book.RecordProgress(latestPage);
            await bookRepository.UpdateAsync(book, token);

            if (!string.IsNullOrWhiteSpace(command.Request.Notes))
            {
                await bookRepository.AddNoteAsync(new BookNote
                {
                    BookId = book.Id,
                    Content = command.Request.Notes.Trim(),
                    PageNumber = book.CurrentPage
                }, token);
            }
        }, cancellationToken);

        return await getBookByIdHandler.HandleAsync(new GetBookByIdQuery(command.UserId, recordedBookId), cancellationToken);
    }
}
