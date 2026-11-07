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
}
