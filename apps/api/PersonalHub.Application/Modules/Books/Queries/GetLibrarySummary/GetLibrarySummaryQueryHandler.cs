using PersonalHub.Application.Modules.Activity.Abstractions;
using PersonalHub.Application.Modules.Books.Abstractions;
using PersonalHub.Application.Modules.Books.Contracts;
using PersonalHub.Application.Modules.Books.Mapping;
using PersonalHub.Domain.Books;
using PersonalHub.Domain.SharedKernel;

namespace PersonalHub.Application.Modules.Books.Queries.GetLibrarySummary;

public sealed class GetLibrarySummaryQueryHandler(IBookRepository bookRepository, IStudySessionRepository sessionRepository)
{
    public async Task<LibrarySummaryDto> HandleAsync(GetLibrarySummaryQuery query, CancellationToken cancellationToken = default)
    {
        var books = (await bookRepository.GetAllAsync(query.UserId, cancellationToken)).ToList();
        var sessions = (await sessionRepository.GetByModuleAsync(query.UserId, ModuleType.Library, cancellationToken)).ToList();
        var notesByBook = await bookRepository.GetNotesByBookIdsAsync(books.Select(book => book.Id).ToList(), cancellationToken);
        var details = books.Select(book => BookDetailProjection.Create(book, sessions, notesByBook[book.Id])).ToList();
        var activeBookIds = books.Select(book => book.Id.ToString()).ToHashSet(StringComparer.Ordinal);
        var deletedBookSessions = sessions
            .Where(session => !activeBookIds.Contains(session.SubjectId))
            .OrderBy(session => session.CreatedAt)
            .Select(DeletedBookReadingProjection.Create)
            .ToList();

        return new LibrarySummaryDto(
            books.Count,
            books.Count(book => book.Status == BookStatus.Reading),
            books.Count(book => book.Status == BookStatus.Done),
            books.Sum(book => book.CurrentPage),
            sessions.Sum(session => session.DurationMinutes),
            details,
            deletedBookSessions);
    }
}
