using PersonalHub.Modules.Budget.Domain.Budget;

namespace PersonalHub.Modules.Budget.Application.Mapping;

/// <summary>Converts stable numeric use-case values into Budget domain enums.</summary>
internal static class BudgetEnumMapping
{
    internal static BudgetScope ToDomainScope(int value) =>
        value switch
        {
            (int)BudgetScope.Personal => BudgetScope.Personal,
            (int)BudgetScope.Household => BudgetScope.Household,
            _ => throw new ArgumentOutOfRangeException(
                nameof(value),
                value,
                "Unknown budget scope."
            ),
        };

    internal static BudgetEntryType ToDomainEntryType(int value) =>
        value switch
        {
            (int)BudgetEntryType.Income => BudgetEntryType.Income,
            (int)BudgetEntryType.Expense => BudgetEntryType.Expense,
            _ => throw new ArgumentOutOfRangeException(
                nameof(value),
                value,
                "Unknown budget entry type."
            ),
        };
}
