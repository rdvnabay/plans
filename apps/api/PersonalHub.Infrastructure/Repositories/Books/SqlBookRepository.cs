using Microsoft.EntityFrameworkCore;
using PersonalHub.Application.Modules.Books.Abstractions;
using PersonalHub.Domain.Books;
using PersonalHub.Infrastructure.Data;

namespace PersonalHub.Infrastructure.Repositories.Books;

public class SqlBookRepository : IBookRepository
{
    private readonly PersonalHubDbContext _context;

    public SqlBookRepository(PersonalHubDbContext context)
    {
        _context = context;
    }

    public async Task<IEnumerable<Book>> GetAllAsync(string userId, CancellationToken cancellationToken = default)
    {
        return await _context.Books
            .Where(b => b.UserId == userId)
            .OrderByDescending(b => b.UpdatedAt)
            .ToListAsync(cancellationToken);
    }

    public async Task<Book?> GetByIdAsync(Guid id, string userId, CancellationToken cancellationToken = default)
    {
        return await _context.Books.FirstOrDefaultAsync(b => b.Id == id && b.UserId == userId, cancellationToken);
    }

    public async Task AddAsync(Book book, CancellationToken cancellationToken = default)
    {
        await _context.Books.AddAsync(book, cancellationToken);
        await _context.SaveChangesAsync(cancellationToken);
    }

    public async Task UpdateAsync(Book book, CancellationToken cancellationToken = default)
    {
        _context.Books.Update(book);
        await _context.SaveChangesAsync(cancellationToken);
    }

    public async Task DeleteAsync(Guid id, string userId, CancellationToken cancellationToken = default)
    {
        var book = await _context.Books.FirstOrDefaultAsync(b => b.Id == id && b.UserId == userId, cancellationToken);
        if (book != null)
        {
            var notes = await _context.BookNotes.Where(n => n.BookId == id).ToListAsync(cancellationToken);
            _context.BookNotes.RemoveRange(notes);
            _context.Books.Remove(book);
            await _context.SaveChangesAsync(cancellationToken);
        }
    }

    public async Task AddNoteAsync(BookNote note, CancellationToken cancellationToken = default)
    {
        await _context.BookNotes.AddAsync(note, cancellationToken);
        await _context.SaveChangesAsync(cancellationToken);
    }

    public async Task<IEnumerable<BookNote>> GetNotesByBookIdAsync(Guid bookId, CancellationToken cancellationToken = default)
    {
        return await _context.BookNotes
            .Where(n => n.BookId == bookId)
            .OrderByDescending(n => n.CreatedAt)
            .ToListAsync(cancellationToken);
    }

    public async Task<ILookup<Guid, BookNote>> GetNotesByBookIdsAsync(IReadOnlyCollection<Guid> bookIds, CancellationToken cancellationToken = default)
    {
        if (bookIds.Count == 0)
            return Array.Empty<BookNote>().ToLookup(note => note.BookId);

        var notes = await _context.BookNotes.AsNoTracking()
            .Where(n => bookIds.Contains(n.BookId))
            .OrderByDescending(n => n.CreatedAt)
            .ToListAsync(cancellationToken);
        return notes.ToLookup(note => note.BookId);
    }
}
