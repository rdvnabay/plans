using Microsoft.EntityFrameworkCore;
using PersonalHub.Domain.Abstractions;
using PersonalHub.Domain.Books;
using PersonalHub.Modules.Books.Infrastructure.Persistence;

namespace PersonalHub.Modules.Books.Infrastructure.Repositories;

internal sealed class SqlBookAggregateRepository(BooksDbContext context) : IBookAggregateRepository
{
    public Task<Book?> GetTrackedAsync(
        BookId id,
        string userId,
        CancellationToken cancellationToken = default)
    {
        return context.Books.FirstOrDefaultAsync(
            book => book.Id == id && book.UserId == userId,
            cancellationToken);
    }

    public void Add(Book book)
    {
        context.Books.Add(book);
    }

    public void Remove(Book book)
    {
        context.Books.Remove(book);
    }
}
