using PersonalHub.Modules.Budget.Application.Contracts;
using PersonalHub.Modules.Budget.Domain.Budget;

namespace PersonalHub.Modules.Budget.Application;

public interface IBudgetApplicationService
{
    Task<IReadOnlyList<BudgetEntryDto>> GetMonthAsync(string userId, BudgetScope scope, DateOnly from, DateOnly through, CancellationToken cancellationToken = default);
    Task<BudgetEntryDto> CreateAsync(string userId, BudgetEntryData data, CancellationToken cancellationToken = default);
    Task<BudgetEntryDto> UpdateAsync(string userId, Guid entryId, BudgetEntryData data, CancellationToken cancellationToken = default);
    Task DeleteAsync(string userId, Guid entryId, CancellationToken cancellationToken = default);
}
