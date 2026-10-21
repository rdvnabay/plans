using PersonalHub.Application.Abstractions;

namespace PersonalHub.Infrastructure.Data;

internal sealed class EfUnitOfWork(PersonalHubDbContext dbContext) : IUnitOfWork
{
    public Task SaveChangesAsync(CancellationToken cancellationToken = default) =>
        dbContext.SaveChangesAsync(cancellationToken);
}
