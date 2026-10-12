using PersonalHub.Application.Modules.Activity;
using PersonalHub.Application.DTOs;
using PersonalHub.Application.Interfaces;
using PersonalHub.Application.Modules.Books;
using PersonalHub.Domain.Enums;

namespace PersonalHub.Application.Modules.Books.Queries.GetLibrarySummary;

public sealed class GetLibrarySummaryQueryHandler(IBookRepository bookRepository, IStudySessionRepository sessionRepository)
{
    public async Task<LibrarySummaryDto> HandleAsync(GetLibrarySummaryQuery query, CancellationToken cancellationToken = default)
    {
        var books = (await bookRepository.GetAllAsync(query.UserId, cancellationToken)).ToList();
        var sessions = (await sessionRepository.GetAllAsync(query.UserId, cancellationToken))
            .Where(session => session.ModuleType == ModuleType.Library).ToList();
        var details = new List<BookDetailDto>(books.Count);

        foreach (var book in books)
        {
            var notes = await bookRepository.GetNotesByBookIdAsync(book.Id, cancellationToken);
            details.Add(BookDetailProjection.Create(book, sessions, notes));
        }

        return new LibrarySummaryDto(
            books.Count,
            books.Count(book => book.Status == BookStatus.Reading),
            books.Count(book => book.Status == BookStatus.Done),
            books.Sum(book => book.CurrentPage),
            sessions.Sum(session => session.DurationMinutes),
            details);
    }
}
