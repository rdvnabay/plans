using PersonalHub.Modules.Budget.Domain.Budget;

namespace PersonalHub.Modules.Budget.Domain.Abstractions;

/// <summary>Bütçe kayıt deposu; değişiklikler IUnitOfWork ile kaydedilir.</summary>
internal interface IBudgetRepository
{
    Task<IReadOnlyList<BudgetEntry>> GetMonthAsync(
        string userId,
        BudgetScope scope,
        DateOnly from,
        DateOnly through,
        CancellationToken cancellationToken = default
    );
    Task<BudgetEntry?> GetOwnedAsync(
        BudgetEntryId entryId,
        string userId,
        CancellationToken cancellationToken = default
    );
    void Add(BudgetEntry entry);
    void Remove(BudgetEntry entry);
}
