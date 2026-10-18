using Microsoft.EntityFrameworkCore;
using PersonalHub.Application.Abstractions;

namespace PersonalHub.Infrastructure.Data;

public sealed class EfTransactionRunner(PersonalHubDbContext dbContext) : ITransactionRunner
{
    public async Task ExecuteAsync(Func<CancellationToken, Task> operation, CancellationToken cancellationToken = default)
    {
        if (dbContext.Database.CurrentTransaction is not null)
        {
            await operation(cancellationToken);
            return;
        }

        await using var transaction = await dbContext.Database.BeginTransactionAsync(cancellationToken);
        await operation(cancellationToken);
        await transaction.CommitAsync(cancellationToken);
    }
}
