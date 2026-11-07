using PersonalHub.Modules.Budget.Application.Contracts;
using PersonalHub.Modules.Budget.Domain.Budget;

namespace PersonalHub.Modules.Budget.Application.Mapping;

internal static class BudgetEntryMapper
{
    internal static BudgetEntryDto ToDto(BudgetEntry entry) =>
        new(
            entry.Id.Value,
            entry.Scope,
            entry.Type,
            entry.Amount,
            entry.Category,
            entry.Description,
            entry.EntryDate,
            entry.MemberName,
            entry.CreatedAt,
            entry.UpdatedAt
        );
}
