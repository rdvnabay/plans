using System.Collections.Concurrent;
using PersonalHub.Application.Interfaces;
using PersonalHub.Domain.Entities;
using PersonalHub.Domain.Enums;

namespace PersonalHub.Infrastructure.Repositories;

public class InMemoryBookRepository : IBookRepository
{
    private readonly ConcurrentDictionary<Guid, Book> _books = new();
    private readonly ConcurrentDictionary<Guid, BookNote> _notes = new();

    public InMemoryBookRepository()
    {
        // Seed veri
        var book1 = new Book
        {
            Id = Guid.Parse("11111111-1111-1111-1111-111111111111"),
            UserId = "demo_user",
            Title = "Atomik Alışkanlıklar",
            Author = "James Clear",
            Category = "Kişisel Gelişim",
            TotalPages = 320,
            CurrentPage = 145,
            Status = BookStatus.Reading,
            Rating = 5,
            Summary = "Küçük değişikliklerin birikimli büyük etkileri üzerine rehber.",
            CreatedAt = DateTime.UtcNow.AddDays(-10)
        };

        var book2 = new Book
        {
            Id = Guid.Parse("22222222-2222-2222-2222-222222222222"),
            UserId = "demo_user",
            Title = "Clean Code (Temiz Kod)",
            Author = "Robert C. Martin",
            Category = "Yazılım Mühendisliği",
            TotalPages = 464,
            CurrentPage = 464,
            Status = BookStatus.Done,
            Rating = 5,
            Summary = "Okunabilir, test edilebilir ve sürdürülebilir kod yazma prensipleri.",
            CreatedAt = DateTime.UtcNow.AddDays(-30)
        };

        var book3 = new Book
        {
            Id = Guid.Parse("33333333-3333-3333-3333-333333333333"),
            UserId = "demo_user",
            Title = "Kelimeler ve Şeyler",
            Author = "Michel Foucault",
            Category = "Felsefe",
            TotalPages = 428,
            CurrentPage = 0,
            Status = BookStatus.Planned,
            CreatedAt = DateTime.UtcNow.AddDays(-2)
        };

        _books.TryAdd(book1.Id, book1);
        _books.TryAdd(book2.Id, book2);
        _books.TryAdd(book3.Id, book3);

        var note1 = new BookNote
        {
            BookId = book1.Id,
            Content = "Hedeflerinize değil, sistemlerinize odaklanın. Alışkanlıklar kimliğinizi şekillendirir.",
            PageNumber = 42,
            CreatedAt = DateTime.UtcNow.AddDays(-5)
        };
        _notes.TryAdd(note1.Id, note1);
    }

    public Task<IEnumerable<Book>> GetAllAsync(string userId, CancellationToken cancellationToken = default)
    {
        var result = _books.Values.Where(b => b.UserId == userId).OrderByDescending(b => b.UpdatedAt).AsEnumerable();
        return Task.FromResult(result);
    }

    public Task<Book?> GetByIdAsync(Guid id, string userId, CancellationToken cancellationToken = default)
    {
        _books.TryGetValue(id, out var book);
        return Task.FromResult(book?.UserId == userId ? book : null);
    }

    public Task AddAsync(Book book, CancellationToken cancellationToken = default)
    {
        _books.TryAdd(book.Id, book);
        return Task.CompletedTask;
    }

    public Task UpdateAsync(Book book, CancellationToken cancellationToken = default)
    {
        book.UpdatedAt = DateTime.UtcNow;
        _books[book.Id] = book;
        return Task.CompletedTask;
    }

    public Task DeleteAsync(Guid id, string userId, CancellationToken cancellationToken = default)
    {
        if (_books.TryGetValue(id, out var book) && book.UserId == userId)
        {
            _books.TryRemove(id, out _);
            foreach (var note in _notes.Values.Where(note => note.BookId == id))
                _notes.TryRemove(note.Id, out _);
        }
        return Task.CompletedTask;
    }

    public Task AddNoteAsync(BookNote note, CancellationToken cancellationToken = default)
    {
        _notes.TryAdd(note.Id, note);
        return Task.CompletedTask;
    }

    public Task<IEnumerable<BookNote>> GetNotesByBookIdAsync(Guid bookId, CancellationToken cancellationToken = default)
    {
        var notes = _notes.Values.Where(n => n.BookId == bookId).OrderByDescending(n => n.CreatedAt).AsEnumerable();
        return Task.FromResult(notes);
    }
}
