using PersonalHub.Application.DTOs;
using PersonalHub.Application.Interfaces;
using PersonalHub.Application.Modules.Books.Queries.GetBookById;
using PersonalHub.Domain.Entities;
using PersonalHub.Domain.Enums;

namespace PersonalHub.Application.Modules.Books.Commands.RecordReadingSession;

public sealed class RecordReadingSessionCommandHandler(
    IBookRepository bookRepository,
    IStudySessionRepository sessionRepository,
    GetBookByIdQueryHandler getBookByIdHandler)
{
    public async Task<BookDetailDto> HandleAsync(RecordReadingSessionCommand command, CancellationToken cancellationToken = default)
    {
        var book = await bookRepository.GetByIdAsync(command.BookId, command.UserId, cancellationToken)
            ?? throw new KeyNotFoundException($"Book not found: {command.BookId}");
        book.RecordProgress(command.Request.NewCurrentPage);
        await bookRepository.UpdateAsync(book, cancellationToken);

        await sessionRepository.AddAsync(new StudySession
        {
            UserId = command.UserId,
            ModuleType = ModuleType.Library,
            SubjectId = book.Id.ToString(),
            SubjectName = book.Title,
            DurationMinutes = command.Request.DurationMinutes,
            Notes = command.Request.Notes
        }, cancellationToken);

        if (!string.IsNullOrWhiteSpace(command.Request.Notes))
        {
            await bookRepository.AddNoteAsync(new BookNote
            {
                BookId = book.Id,
                Content = command.Request.Notes.Trim(),
                PageNumber = book.CurrentPage
            }, cancellationToken);
        }

        return await getBookByIdHandler.HandleAsync(new GetBookByIdQuery(command.UserId, book.Id), cancellationToken);
    }
}
