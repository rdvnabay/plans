using PersonalHub.Application.Modules.Activity;
using PersonalHub.Application.DTOs;
using PersonalHub.Application.Interfaces;
using PersonalHub.Application.Modules.Books.Queries.GetBookById;
using PersonalHub.Domain.Entities;
using PersonalHub.Domain.Enums;

namespace PersonalHub.Application.Modules.Books.Commands.RecordReadingSession;

public sealed class RecordReadingSessionCommandHandler(
    IBookRepository bookRepository,
    IStudySessionRepository sessionRepository,
    ITransactionRunner transactionRunner,
    GetBookByIdQueryHandler getBookByIdHandler,
    TimeProvider timeProvider)
{
    public async Task<BookDetailDto> HandleAsync(RecordReadingSessionCommand command, CancellationToken cancellationToken = default)
    {
        Guid recordedBookId = command.BookId;
        await transactionRunner.ExecuteAsync(async token =>
        {
            var book = await bookRepository.GetByIdAsync(command.BookId, command.UserId, token)
                ?? throw new KeyNotFoundException($"Book not found: {command.BookId}");
            var startPage = command.Request.StartPage ?? book.CurrentPage;
            book.RecordProgress(command.Request.NewCurrentPage);
            await bookRepository.UpdateAsync(book, token);
            recordedBookId = book.Id;

            await sessionRepository.AddAsync(new StudySession
            {
                UserId = command.UserId,
                ModuleType = ModuleType.Library,
                SubjectId = book.Id.ToString(),
                SubjectName = book.Title,
                DurationMinutes = command.Request.DurationMinutes,
                StartPage = startPage,
                EndPage = command.Request.EndPage ?? command.Request.NewCurrentPage,
                ReadingCycleNumber = book.ReadingCycleNumber,
                Notes = command.Request.Notes,
                CreatedAt = command.Request.SessionDate?.UtcDateTime ?? timeProvider.GetUtcNow().UtcDateTime
            }, token);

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
