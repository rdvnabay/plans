using PersonalHub.Domain.Books;
using PersonalHub.Modules.Books.Application.Abstractions;
using PersonalHub.Modules.Books.Application.Contracts;
using PersonalHub.Modules.Books.Application.Mapping;

namespace PersonalHub.Modules.Books.Application.Queries.GetLibrarySummary;

public sealed class GetLibrarySummaryQueryHandler
{
    private readonly IBookRepository _bookRepository;
    private readonly IBooksActivityRepository _activityRepository;

    internal GetLibrarySummaryQueryHandler(IBookRepository bookRepository, IBooksActivityRepository activityRepository)
    {
        _bookRepository = bookRepository;
        _activityRepository = activityRepository;
    }
    public async Task<LibrarySummaryDto> HandleAsync(GetLibrarySummaryQuery query, CancellationToken cancellationToken = default)
    {
        var books = (await _bookRepository.GetAllAsync(query.UserId, cancellationToken)).ToList();
        var sessions = await _activityRepository.GetLibrarySessionsAsync(query.UserId, cancellationToken);
        var notesByBook = await _bookRepository.GetNotesByBookIdsAsync(books.Select(book => book.Id).ToList(), cancellationToken);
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
