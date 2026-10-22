using PersonalHub.Domain.Budget;

namespace PersonalHub.Application.Modules.Budget.Abstractions;

/// <summary>Bütçe kayıtları. Değişiklikler ve yazımlar <c>IUnitOfWork</c> ile kaydedilir.</summary>
public interface IBudgetRepository
{
    Task<IReadOnlyList<BudgetEntry>> GetMonthAsync(
        string userId,
        BudgetScope scope,
        DateOnly from,
        DateOnly to,
        CancellationToken cancellationToken = default);

    /// <summary>Kullanıcının bütçe kaydı (izlenen; değişiklik <c>IUnitOfWork</c> ile yazılır).</summary>
    Task<BudgetEntry?> GetOwnedAsync(
        Guid entryId,
        string userId,
        CancellationToken cancellationToken = default);

    void Add(BudgetEntry entry);
    void Remove(BudgetEntry entry);
}
