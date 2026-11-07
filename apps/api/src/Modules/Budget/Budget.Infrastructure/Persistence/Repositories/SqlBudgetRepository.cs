using Microsoft.EntityFrameworkCore;
using PersonalHub.Modules.Budget.Domain.Abstractions;
using PersonalHub.Modules.Budget.Domain.Budget;
using PersonalHub.Modules.Budget.Infrastructure.Persistence;

namespace PersonalHub.Modules.Budget.Infrastructure.Persistence.Repositories;

internal sealed class SqlBudgetRepository(BudgetDbContext context) : IBudgetRepository
{
    public async Task<IReadOnlyList<BudgetEntry>> GetMonthAsync(
        string userId,
        BudgetScope scope,
        DateOnly from,
        DateOnly through,
        CancellationToken cancellationToken = default
    ) =>
        await context
            .BudgetEntries.AsNoTracking()
            .Where(entry =>
                entry.UserId == userId
                && entry.Scope == scope
                && entry.EntryDate >= from
                && entry.EntryDate <= through
            )
            .OrderByDescending(entry => entry.EntryDate)
            .ThenByDescending(entry => entry.CreatedAt)
            .ToListAsync(cancellationToken);

    public Task<BudgetEntry?> GetOwnedAsync(
        BudgetEntryId entryId,
        string userId,
        CancellationToken cancellationToken = default
    ) =>
        context.BudgetEntries.FirstOrDefaultAsync(
            entry => entry.Id == entryId && entry.UserId == userId,
            cancellationToken
        );

    public void Add(BudgetEntry entry) => context.BudgetEntries.Add(entry);

    public void Remove(BudgetEntry entry) => context.BudgetEntries.Remove(entry);
}
