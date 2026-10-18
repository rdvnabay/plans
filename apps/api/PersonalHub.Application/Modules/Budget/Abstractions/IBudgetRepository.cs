using PersonalHub.Domain.Budget;

namespace PersonalHub.Application.Modules.Budget.Abstractions;

public interface IBudgetRepository
{
    Task<IReadOnlyList<BudgetEntry>> GetMonthAsync(
        string userId,
        BudgetScope scope,
        DateOnly from,
        DateOnly to,
        CancellationToken cancellationToken = default);

    Task<BudgetEntry?> GetOwnedAsync(
        Guid entryId,
        string userId,
        CancellationToken cancellationToken = default);

    Task AddAsync(BudgetEntry entry, CancellationToken cancellationToken = default);
    Task SaveChangesAsync(CancellationToken cancellationToken = default);
    Task DeleteAsync(BudgetEntry entry, CancellationToken cancellationToken = default);
}
