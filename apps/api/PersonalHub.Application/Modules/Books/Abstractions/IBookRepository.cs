using PersonalHub.Domain.Books;

namespace PersonalHub.Application.Modules.Books.Abstractions;

public interface IBookRepository
{
    Task<IEnumerable<Book>> GetAllAsync(string userId, CancellationToken cancellationToken = default);
    Task<Book?> GetByIdAsync(Guid id, string userId, CancellationToken cancellationToken = default);
    Task AddAsync(Book book, CancellationToken cancellationToken = default);
    Task UpdateAsync(Book book, CancellationToken cancellationToken = default);
    Task DeleteAsync(Guid id, string userId, CancellationToken cancellationToken = default);
    Task AddNoteAsync(BookNote note, CancellationToken cancellationToken = default);
    Task<IEnumerable<BookNote>> GetNotesByBookIdAsync(Guid bookId, CancellationToken cancellationToken = default);
    /// <summary>Notes of several books in one query, newest first per book.</summary>
    Task<ILookup<Guid, BookNote>> GetNotesByBookIdsAsync(IReadOnlyCollection<Guid> bookIds, CancellationToken cancellationToken = default);
}
