using PersonalHub.Domain.Books;

namespace PersonalHub.Modules.Books.Application.Abstractions;

/// <summary>Read-only Books query port.</summary>
internal interface IBookRepository
{
    Task<IEnumerable<Book>> GetAllAsync(
        string userId,
        CancellationToken cancellationToken = default);

    Task<Book?> GetByIdAsync(
        BookId id,
        string userId,
        CancellationToken cancellationToken = default);

    Task<IEnumerable<BookNote>> GetNotesByBookIdAsync(
        BookId bookId,
        CancellationToken cancellationToken = default);

    Task<ILookup<Guid, BookNote>> GetNotesByBookIdsAsync(
        IReadOnlyCollection<Guid> bookIds,
        CancellationToken cancellationToken = default);
}
