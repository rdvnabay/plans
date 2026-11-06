using PersonalHub.Modules.Books.Application.Abstractions;

namespace PersonalHub.Modules.Books.Infrastructure.Persistence;

internal sealed class BooksUnitOfWork(BooksDbContext dbContext) : IBooksUnitOfWork
{
    public async Task SaveChangesAsync(CancellationToken cancellationToken = default)
    {
        await dbContext.SaveChangesAsync(cancellationToken);
    }
}
