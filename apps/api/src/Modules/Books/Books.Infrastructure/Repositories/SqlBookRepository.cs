using Microsoft.EntityFrameworkCore;
using PersonalHub.Domain.Books;
using PersonalHub.Modules.Books.Application.Abstractions;
using PersonalHub.Modules.Books.Infrastructure.Persistence;

namespace PersonalHub.Modules.Books.Infrastructure.Repositories;

internal sealed class SqlBookRepository(BooksDbContext context) : IBookRepository
{
    public async Task<IEnumerable<Book>> GetAllAsync(
        string userId,
        CancellationToken cancellationToken = default) =>
        await context.Books
            .AsNoTracking()
            .Where(book => book.UserId == userId)
            .OrderByDescending(book => book.UpdatedAt)
            .ToListAsync(cancellationToken);

    public Task<Book?> GetByIdAsync(
        Guid id,
        string userId,
        CancellationToken cancellationToken = default) =>
        context.Books
            .AsNoTracking()
            .FirstOrDefaultAsync(
                book => book.Id == id && book.UserId == userId,
                cancellationToken);

    public async Task<IEnumerable<BookNote>> GetNotesByBookIdAsync(
        Guid bookId,
        CancellationToken cancellationToken = default) =>
        await context.Set<BookNote>()
            .AsNoTracking()
            .Where(note => note.BookId == bookId)
            .OrderByDescending(note => note.CreatedAt)
            .ToListAsync(cancellationToken);

    public async Task<ILookup<Guid, BookNote>> GetNotesByBookIdsAsync(
        IReadOnlyCollection<Guid> bookIds,
        CancellationToken cancellationToken = default)
    {
        if (bookIds.Count == 0)
        {
            return Array.Empty<BookNote>().ToLookup(note => note.BookId);
        }

        var notes = await context.Set<BookNote>()
            .AsNoTracking()
            .Where(note => bookIds.Contains(note.BookId))
            .OrderByDescending(note => note.CreatedAt)
            .ToListAsync(cancellationToken);

        return notes.ToLookup(note => note.BookId);
    }
}
