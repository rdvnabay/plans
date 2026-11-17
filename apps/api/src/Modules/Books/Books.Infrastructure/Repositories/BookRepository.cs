using Microsoft.EntityFrameworkCore;
using PersonalHub.Domain.Books;
using PersonalHub.Modules.Books.Application.Abstractions;
using PersonalHub.Modules.Books.Infrastructure.Persistence;

namespace PersonalHub.Modules.Books.Infrastructure.Repositories;

internal sealed class BookRepository(BooksDbContext context) : IBookRepository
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

    public async Task<IReadOnlyList<Book>> ListPagedAsync(
        string userId,
        string? query,
        BookStatus? status,
        int limit,
        DateTime? cursorUpdatedAt,
        Guid? cursorId,
        CancellationToken cancellationToken = default)
    {
        var q = context.Books
            .AsNoTracking()
            .Where(book => book.UserId == userId);

        if (status.HasValue)
        {
            q = q.Where(book => book.Status == status.Value);
        }

        if (!string.IsNullOrWhiteSpace(query))
        {
            var trimmed = query.Trim();
            q = q.Where(book => book.Title.Contains(trimmed) || book.Author.Contains(trimmed));
        }

        if (cursorUpdatedAt.HasValue && cursorId.HasValue)
        {
            var dt = cursorUpdatedAt.Value;
            var cid = new BookId(cursorId.Value);
            q = q.Where(book =>
                book.UpdatedAt < dt ||
                (book.UpdatedAt == dt && book.Id != cid));
        }

        return await q
            .OrderByDescending(book => book.UpdatedAt)
            .Take(limit)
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
}
