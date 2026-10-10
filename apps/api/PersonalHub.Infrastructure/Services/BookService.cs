using PersonalHub.Application.DTOs;
using PersonalHub.Application.Interfaces;
using PersonalHub.Domain.Entities;
using PersonalHub.Domain.Enums;

namespace PersonalHub.Infrastructure.Services;

public class BookService : IBookService
{
    private readonly IBookRepository _bookRepository;
    private readonly IStudySessionRepository _sessionRepository;

    public BookService(IBookRepository bookRepository, IStudySessionRepository sessionRepository)
    {
        _bookRepository = bookRepository;
        _sessionRepository = sessionRepository;
    }

    public async Task<LibrarySummaryDto> GetLibrarySummaryAsync(string userId, CancellationToken cancellationToken = default)
    {
        var books = (await _bookRepository.GetAllAsync(userId, cancellationToken)).ToList();
        var allSessions = (await _sessionRepository.GetAllAsync(userId, cancellationToken))
            .Where(s => s.ModuleType == ModuleType.Library)
            .ToList();

        var bookDetails = new List<BookDetailDto>();

        foreach (var b in books)
        {
            var sessions = allSessions.Where(s => s.SubjectId == b.Id.ToString()).ToList();
            int totalMins = sessions.Sum(s => s.DurationMinutes);
            DateTime? lastRead = sessions.Any() ? sessions.Max(s => s.CreatedAt) : null;
            var notes = (await _bookRepository.GetNotesByBookIdAsync(b.Id, cancellationToken))
                .Select(n => new BookNoteDto(n.Id, n.BookId, n.Content, n.PageNumber, n.CreatedAt))
                .ToList();

            double progress = b.TotalPages > 0 ? Math.Round((double)b.CurrentPage / b.TotalPages * 100, 1) : 0;

            bookDetails.Add(new BookDetailDto(
                b.Id,
                b.Title,
                b.Author,
                b.Isbn,
                b.Category,
                b.TotalPages,
                b.CurrentPage,
                progress,
                b.Status,
                totalMins,
                sessions.Count,
                b.Rating,
                b.Summary,
                lastRead,
                notes
            ));
        }

        int totalPagesRead = books.Sum(b => b.CurrentPage);
        int totalMinutesRead = allSessions.Sum(s => s.DurationMinutes);

        return new LibrarySummaryDto(
            books.Count,
            books.Count(b => b.Status == BookStatus.Reading),
            books.Count(b => b.Status == BookStatus.Done),
            totalPagesRead,
            totalMinutesRead,
            bookDetails
        );
    }

    public async Task<BookDetailDto> GetBookByIdAsync(Guid id, CancellationToken cancellationToken = default)
    {
        var book = await _bookRepository.GetByIdAsync(id, cancellationToken);
        if (book == null) throw new KeyNotFoundException($"Book not found: {id}");

        var sessions = (await _sessionRepository.GetAllAsync(book.UserId, cancellationToken))
            .Where(s => s.ModuleType == ModuleType.Library && s.SubjectId == id.ToString())
            .ToList();

        var notes = (await _bookRepository.GetNotesByBookIdAsync(book.Id, cancellationToken))
            .Select(n => new BookNoteDto(n.Id, n.BookId, n.Content, n.PageNumber, n.CreatedAt))
            .ToList();

        double progress = book.TotalPages > 0 ? Math.Round((double)book.CurrentPage / book.TotalPages * 100, 1) : 0;

        return new BookDetailDto(
            book.Id,
            book.Title,
            book.Author,
            book.Isbn,
            book.Category,
            book.TotalPages,
            book.CurrentPage,
            progress,
            book.Status,
            sessions.Sum(s => s.DurationMinutes),
            sessions.Count,
            book.Rating,
            book.Summary,
            sessions.Any() ? sessions.Max(s => s.CreatedAt) : null,
            notes
        );
    }

    public async Task<BookDetailDto> CreateBookAsync(string userId, CreateBookRequest request, CancellationToken cancellationToken = default)
    {
        var book = new Book
        {
            UserId = userId,
            Title = request.Title,
            Author = request.Author,
            Isbn = request.Isbn,
            Category = request.Category,
            TotalPages = request.TotalPages,
            CurrentPage = 0,
            Status = request.Status
        };

        await _bookRepository.AddAsync(book, cancellationToken);
        return await GetBookByIdAsync(book.Id, cancellationToken);
    }

    public async Task<BookDetailDto> RecordReadingSessionAsync(string userId, Guid bookId, UpdateBookProgressRequest request, CancellationToken cancellationToken = default)
    {
        var book = await _bookRepository.GetByIdAsync(bookId, cancellationToken);
        if (book == null) throw new KeyNotFoundException($"Book not found: {bookId}");

        int oldPage = book.CurrentPage;
        book.CurrentPage = Math.Clamp(request.NewCurrentPage, 0, book.TotalPages);

        if (book.CurrentPage >= book.TotalPages)
        {
            book.Status = BookStatus.Done;
        }
        else if (book.CurrentPage > 0 && book.Status == BookStatus.Planned)
        {
            book.Status = BookStatus.Reading;
        }

        await _bookRepository.UpdateAsync(book, cancellationToken);

        // StudySession kaydı oluştur (DRY & Ortak seans modeli)
        var session = new StudySession
        {
            UserId = userId,
            ModuleType = ModuleType.Library,
            SubjectId = book.Id.ToString(),
            SubjectName = book.Title,
            DurationMinutes = request.DurationMinutes,
            Notes = request.Notes
        };
        await _sessionRepository.AddAsync(session, cancellationToken);

        if (!string.IsNullOrWhiteSpace(request.Notes))
        {
            await _bookRepository.AddNoteAsync(new BookNote
            {
                BookId = book.Id,
                Content = request.Notes,
                PageNumber = book.CurrentPage
            }, cancellationToken);
        }

        return await GetBookByIdAsync(book.Id, cancellationToken);
    }

    public async Task<BookDetailDto> UpdateBookAsync(Guid id, UpdateBookRequest request, CancellationToken cancellationToken = default)
    {
        var book = await _bookRepository.GetByIdAsync(id, cancellationToken);
        if (book == null) throw new KeyNotFoundException($"Book not found: {id}");

        book.Title = request.Title;
        book.Author = request.Author;
        book.Isbn = request.Isbn;
        book.Category = request.Category;
        book.TotalPages = request.TotalPages;
        book.CurrentPage = Math.Clamp(request.CurrentPage, 0, request.TotalPages);
        book.Status = request.Status;

        await _bookRepository.UpdateAsync(book, cancellationToken);
        return await GetBookByIdAsync(book.Id, cancellationToken);
    }

    public async Task DeleteBookAsync(Guid id, CancellationToken cancellationToken = default)
    {
        await _bookRepository.DeleteAsync(id, cancellationToken);
    }

    public async Task AddNoteAsync(Guid bookId, string content, int? pageNumber, CancellationToken cancellationToken = default)
    {
        await _bookRepository.AddNoteAsync(new BookNote
        {
            BookId = bookId,
            Content = content,
            PageNumber = pageNumber
        }, cancellationToken);
    }
}
