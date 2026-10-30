using Microsoft.EntityFrameworkCore;
using PersonalHub.Domain.Books;
using PersonalHub.Infrastructure.Data;
using PersonalHub.Modules.Books.Application.Abstractions;

namespace PersonalHub.Modules.Books.Infrastructure.Repositories;

internal class SqlBookRepository : IBookRepository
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

    public void Add(Book book) => _context.Books.Add(book);

    public void Remove(Book book) => _context.Books.Remove(book);

    public void AddNote(BookNote note) => _context.BookNotes.Add(note);

    public void RemoveNotes(IEnumerable<BookNote> notes) => _context.BookNotes.RemoveRange(notes);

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
