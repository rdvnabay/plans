using PersonalHub.Application.DTOs;
using PersonalHub.Domain.Entities;

namespace PersonalHub.Application.Modules.Books;

internal static class BookDetailProjection
{
    public static BookDetailDto Create(Book book, IReadOnlyCollection<StudySession> sessions, IEnumerable<BookNote> notes)
    {
        var readingSessions = sessions.Where(session => session.SubjectId == book.Id.ToString()).ToList();
        var noteDtos = notes.Select(note => new BookNoteDto(note.Id, note.BookId, note.Content, note.PageNumber, note.CreatedAt)).ToList();
        var progress = book.TotalPages > 0 ? Math.Round((double)book.CurrentPage / book.TotalPages * 100, 1) : 0;

        return new BookDetailDto(
            book.Id, book.Title, book.Author, book.Isbn, book.Category,
            book.TotalPages, book.CurrentPage, progress, book.Status,
            readingSessions.Sum(session => session.DurationMinutes),
            readingSessions.Count, book.Rating, book.Summary,
            readingSessions.Count > 0 ? readingSessions.Max(session => session.CreatedAt) : null,
            noteDtos);
    }
}
