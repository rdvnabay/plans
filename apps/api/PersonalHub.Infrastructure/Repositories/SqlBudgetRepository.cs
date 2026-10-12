using Microsoft.EntityFrameworkCore;
using PersonalHub.Application.Modules.Budget;
using PersonalHub.Domain.Entities;
using PersonalHub.Domain.Enums;
using PersonalHub.Infrastructure.Data;

namespace PersonalHub.Infrastructure.Repositories;

public sealed class SqlBudgetRepository(PersonalHubDbContext context) : IBudgetRepository
{
    public async Task<IReadOnlyList<BudgetEntry>> GetMonthAsync(
        string userId, BudgetScope scope, DateOnly from, DateOnly to, CancellationToken cancellationToken = default) =>
        await context.BudgetEntries.AsNoTracking()
            .Where(entry => entry.UserId == userId && entry.Scope == scope && entry.EntryDate >= from && entry.EntryDate <= to)
            .OrderByDescending(entry => entry.EntryDate)
            .ThenByDescending(entry => entry.CreatedAt)
            .ToListAsync(cancellationToken);

    public Task<BudgetEntry?> GetOwnedAsync(Guid entryId, string userId, CancellationToken cancellationToken = default) =>
        context.BudgetEntries.FirstOrDefaultAsync(entry => entry.Id == entryId && entry.UserId == userId, cancellationToken);

    public async Task AddAsync(BudgetEntry entry, CancellationToken cancellationToken = default)
    {
        await context.BudgetEntries.AddAsync(entry, cancellationToken);
        await context.SaveChangesAsync(cancellationToken);
    }

    public Task SaveChangesAsync(CancellationToken cancellationToken = default) =>
        context.SaveChangesAsync(cancellationToken);

    public async Task DeleteAsync(BudgetEntry entry, CancellationToken cancellationToken = default)
    {
        context.BudgetEntries.Remove(entry);
        await context.SaveChangesAsync(cancellationToken);
    }
}
