using PersonalHub.Domain.Entities;
using PersonalHub.Domain.Enums;

namespace PersonalHub.Application.Interfaces;

public interface IBudgetRepository
{
    Task<IReadOnlyList<BudgetEntry>> GetMonthAsync(string userId, BudgetScope scope, DateOnly from, DateOnly to, CancellationToken cancellationToken = default);
    Task<BudgetEntry?> GetByIdAsync(Guid id, string userId, CancellationToken cancellationToken = default);
    Task SaveAsync(BudgetEntry entry, bool isNew, CancellationToken cancellationToken = default);
    Task DeleteAsync(BudgetEntry entry, CancellationToken cancellationToken = default);
}
