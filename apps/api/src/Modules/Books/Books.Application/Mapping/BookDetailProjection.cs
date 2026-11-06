using PersonalHub.Domain.Books;
using PersonalHub.Modules.Books.Application.Abstractions;
using PersonalHub.Modules.Books.Application.Contracts;

namespace PersonalHub.Modules.Books.Application.Mapping;

internal static class BookDetailProjection
{
    public static BookDetailDto Create(
        Book book,
        IReadOnlyCollection<BooksActivitySession> sessions,
        IEnumerable<BookNote> notes)
    {
        var readingSessions = sessions
            .Where(session => session.SubjectId == book.Id.ToString())
            .ToList();

        var noteDtos = notes.Select(note => new BookNoteDto(
            note.Id.Value,
            note.BookId.Value,
            note.Content,
            note.PageNumber,
            note.CreatedAt)).ToList();

        var readingSessionDtos = readingSessions
            .OrderBy(session => session.CreatedAt)
            .Select(session => new ReadingSessionDto(
                session.Id,
                session.CreatedAt,
                session.DurationMinutes,
                session.StartPage,
                session.EndPage,
                session.StartPage.HasValue && session.EndPage.HasValue
                    ? Math.Max(0, session.EndPage.Value - session.StartPage.Value)
                    : null,
                session.ReadingCycleNumber ?? 1,
                session.Notes))
            .ToList();

        var readingCycles = readingSessions
            .GroupBy(session => session.ReadingCycleNumber ?? 1)
            .OrderBy(group => group.Key)
            .Select(group =>
            {
                var cycleSessions = group.OrderBy(session => session.CreatedAt).ToList();
                var start = cycleSessions[0].CreatedAt;
                var completionSession = cycleSessions.FirstOrDefault(session =>
                    session.EndPage.HasValue && session.EndPage.Value >= book.TotalPages);
                var pagesRead = cycleSessions
                    .Where(session => session.StartPage.HasValue && session.EndPage.HasValue)
                    .Sum(session => Math.Max(0, session.EndPage!.Value - session.StartPage!.Value));

                return new ReadingCycleDto(
                    group.Key,
                    start,
                    completionSession?.CreatedAt,
                    pagesRead,
                    cycleSessions.Select(session => session.CreatedAt.Date).Distinct().Count(),
                    completionSession is null ? null : Math.Max(1, (completionSession.CreatedAt.Date - start.Date).Days + 1),
                    cycleSessions.Sum(session => session.DurationMinutes),
                    cycleSessions.Count);
            })
            .ToList();

        var progress = book.TotalPages > 0 ? Math.Round((double)book.CurrentPage / book.TotalPages * 100, 1) : 0;

        return new BookDetailDto(
            book.Id.Value,
            book.Title,
            book.Author,
            book.TotalPages,
            book.CurrentPage,
            progress,
            book.Status,
            readingSessions.Sum(session => session.DurationMinutes),
            readingSessions.Count,
            book.Rating,
            book.Summary,
            readingSessions.Count > 0 ? readingSessions.Max(session => session.CreatedAt) : null,
            noteDtos,
            book.ReadingCycleNumber,
            readingCycles,
            readingSessionDtos);
    }
}
