using PersonalHub.Modules.Budget.Application.Abstractions;
using PersonalHub.Modules.Budget.Infrastructure.Persistence;

namespace PersonalHub.Modules.Budget.Infrastructure;

internal sealed class BudgetUnitOfWork(BudgetDbContext dbContext) : IBudgetUnitOfWork
{
    public Task SaveChangesAsync(CancellationToken cancellationToken = default) =>
        dbContext.SaveChangesAsync(cancellationToken);
}
