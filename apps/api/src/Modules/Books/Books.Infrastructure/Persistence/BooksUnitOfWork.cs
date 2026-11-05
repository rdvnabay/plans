using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Infrastructure.Data;
using PersonalHub.Modules.Books.Application.Abstractions;

namespace PersonalHub.Modules.Books.Infrastructure.Persistence;

internal sealed class BooksUnitOfWork(
    BooksDbContext dbContext,
    PersonalHubDbContext? hostContext = null) : IBooksUnitOfWork, IUnitOfWork
{
    public async Task SaveChangesAsync(CancellationToken cancellationToken = default)
    {
        await dbContext.SaveChangesAsync(cancellationToken);
        if (hostContext is not null && hostContext.ChangeTracker.HasChanges())
        {
            await hostContext.SaveChangesAsync(cancellationToken);
        }
    }
}
