using Microsoft.EntityFrameworkCore;
using PersonalHub.Domain.Books;
using PersonalHub.Modules.Books.Application.Abstractions;
using PersonalHub.Modules.Books.Infrastructure.Persistence;

namespace PersonalHub.Modules.Books.Infrastructure.Repositories;

internal sealed class SqlBookRepository(BooksDbContext context) : IBookRepository
{
    public async Task<IEnumerable<Book>> GetAllAsync(
        string userId,
        CancellationToken cancellationToken = default)
    {
        return await context.Books
            .AsNoTracking()
            .Where(book => book.UserId == userId)
            .OrderByDescending(book => book.UpdatedAt)
            .ToListAsync(cancellationToken);
    }

    public Task<Book?> GetByIdAsync(
        BookId id,
        string userId,
        CancellationToken cancellationToken = default)
    {
        return context.Books
            .AsNoTracking()
            .FirstOrDefaultAsync(
                book => book.Id == id && book.UserId == userId,
                cancellationToken);
    }

    public async Task<IEnumerable<BookNote>> GetNotesByBookIdAsync(
        BookId bookId,
        CancellationToken cancellationToken = default)
    {
        return await context.Set<BookNote>()
            .AsNoTracking()
            .Where(note => note.BookId == bookId)
            .OrderByDescending(note => note.CreatedAt)
            .ToListAsync(cancellationToken);
    }

    public async Task<ILookup<Guid, BookNote>> GetNotesByBookIdsAsync(
        IReadOnlyCollection<Guid> bookIds,
        CancellationToken cancellationToken = default)
    {
        if (bookIds.Count == 0)
        {
            return Array.Empty<BookNote>().ToLookup(note => note.BookId.Value);
        }

        var typedIds = bookIds.Select(id => new BookId(id)).ToList();

        var notes = await context.Set<BookNote>()
            .AsNoTracking()
            .Where(note => typedIds.Contains(note.BookId))
            .OrderByDescending(note => note.CreatedAt)
            .ToListAsync(cancellationToken);

        return notes.ToLookup(note => note.BookId.Value);
    }
}
