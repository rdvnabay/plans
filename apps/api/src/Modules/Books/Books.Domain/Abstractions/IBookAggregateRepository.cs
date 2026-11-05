using PersonalHub.Domain.Books;

namespace PersonalHub.Domain.Abstractions;

/// <summary>Book aggregate write port. Notes are persisted through their owning root.</summary>
internal interface IBookAggregateRepository
{
    Task<Book?> GetTrackedAsync(
        Guid id,
        string userId,
        CancellationToken cancellationToken = default);

    Task<Book?> GetTrackedWithNotesAsync(
        Guid id,
        string userId,
        CancellationToken cancellationToken = default);

    void Add(Book book);

    void AddNote(Book book, BookNote note);

    void Remove(Book book);
}
