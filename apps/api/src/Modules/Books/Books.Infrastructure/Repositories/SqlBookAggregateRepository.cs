using Microsoft.EntityFrameworkCore;
using PersonalHub.Domain.Abstractions;
using PersonalHub.Domain.Books;
using PersonalHub.Modules.Books.Infrastructure.Persistence;

namespace PersonalHub.Modules.Books.Infrastructure.Repositories;

internal sealed class SqlBookAggregateRepository(BooksDbContext context) : IBookAggregateRepository
{
    public Task<Book?> GetTrackedAsync(
        Guid id,
        string userId,
        CancellationToken cancellationToken = default) =>
        context.Books.FirstOrDefaultAsync(
            book => book.Id == id && book.UserId == userId,
            cancellationToken);

    public async Task<Book?> GetTrackedWithNotesAsync(
        Guid id,
        string userId,
        CancellationToken cancellationToken = default)
    {
        var book = await GetTrackedAsync(id, userId, cancellationToken);
        if (book is null)
        {
            return null;
        }

        var notes = await context.BookNotes
            .Where(note => note.BookId == book.Id)
            .OrderByDescending(note => note.CreatedAt)
            .ToListAsync(cancellationToken);

        foreach (var note in notes)
        {
            book.AddNote(note);
        }

        return book;
    }

    public void Add(Book book) => context.Books.Add(book);

    public void AddNote(Book book, BookNote note)
    {
        book.AddNote(note);
        context.BookNotes.Add(note);
    }

    public void Remove(Book book)
    {
        var notes = book.RemoveAllNotes();
        context.BookNotes.RemoveRange(notes);
        context.Books.Remove(book);
    }
}
