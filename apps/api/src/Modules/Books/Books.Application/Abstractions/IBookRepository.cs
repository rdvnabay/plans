using PersonalHub.Domain.Books;

namespace PersonalHub.Modules.Books.Application.Abstractions;

/// <summary>Books persistence port. It never saves; command handlers save through <c>IUnitOfWork</c>.</summary>
internal interface IBookRepository
{
    Task<IEnumerable<Book>> GetAllAsync(string userId, CancellationToken cancellationToken = default);
    /// <summary>Loads the book tracked, so a command can change it with domain methods.</summary>
    Task<Book?> GetByIdAsync(Guid id, string userId, CancellationToken cancellationToken = default);
    void Add(Book book);
    void Remove(Book book);
    void AddNote(BookNote note);
    void RemoveNotes(IEnumerable<BookNote> notes);
    /// <summary>Notes of one book, newest first; tracked, so a command can remove them.</summary>
    Task<IEnumerable<BookNote>> GetNotesByBookIdAsync(Guid bookId, CancellationToken cancellationToken = default);
    /// <summary>Notes of several books in one query, newest first per book.</summary>
    Task<ILookup<Guid, BookNote>> GetNotesByBookIdsAsync(IReadOnlyCollection<Guid> bookIds, CancellationToken cancellationToken = default);
}
