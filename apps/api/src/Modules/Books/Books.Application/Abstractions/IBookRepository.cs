using PersonalHub.Domain.Books;

namespace PersonalHub.Modules.Books.Application.Abstractions;

/// <summary>Read-only Books query port.</summary>
internal interface IBookRepository
{
    Task<IEnumerable<Book>> GetAllAsync(
        string userId,
        CancellationToken cancellationToken = default);

    Task<IReadOnlyList<Book>> ListPagedAsync(
        string userId,
        string? query,
        BookStatus? status,
        int limit,
        DateTime? cursorUpdatedAt,
        Guid? cursorId,
        CancellationToken cancellationToken = default);

    Task<Book?> GetByIdAsync(
        BookId id,
        string userId,
        CancellationToken cancellationToken = default);
}
