using PersonalHub.Application.DTOs;

namespace PersonalHub.Application.Interfaces;

public interface IBookService
{
    Task<LibrarySummaryDto> GetLibrarySummaryAsync(string userId, CancellationToken cancellationToken = default);
    Task<BookDetailDto> GetBookByIdAsync(Guid id, CancellationToken cancellationToken = default);
    Task<BookDetailDto> CreateBookAsync(string userId, CreateBookRequest request, CancellationToken cancellationToken = default);
    Task<BookDetailDto> UpdateBookAsync(Guid id, UpdateBookRequest request, CancellationToken cancellationToken = default);
    Task DeleteBookAsync(Guid id, CancellationToken cancellationToken = default);
    Task<BookDetailDto> RecordReadingSessionAsync(string userId, Guid bookId, UpdateBookProgressRequest request, CancellationToken cancellationToken = default);
    Task AddNoteAsync(Guid bookId, string content, int? pageNumber, CancellationToken cancellationToken = default);
}
