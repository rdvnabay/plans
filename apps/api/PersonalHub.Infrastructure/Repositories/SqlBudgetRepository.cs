using Microsoft.EntityFrameworkCore;
using PersonalHub.Application.Interfaces;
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

    public Task<BudgetEntry?> GetByIdAsync(Guid id, string userId, CancellationToken cancellationToken = default) =>
        context.BudgetEntries.FirstOrDefaultAsync(entry => entry.Id == id && entry.UserId == userId, cancellationToken);

    public async Task SaveAsync(BudgetEntry entry, bool isNew, CancellationToken cancellationToken = default)
    {
        if (isNew) await context.BudgetEntries.AddAsync(entry, cancellationToken);
        await context.SaveChangesAsync(cancellationToken);
    }

    public async Task DeleteAsync(BudgetEntry entry, CancellationToken cancellationToken = default)
    {
        context.BudgetEntries.Remove(entry);
        await context.SaveChangesAsync(cancellationToken);
    }
}
