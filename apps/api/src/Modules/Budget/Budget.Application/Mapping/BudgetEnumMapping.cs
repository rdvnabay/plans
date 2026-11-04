using PersonalHub.Modules.Budget.Domain.Budget;

namespace PersonalHub.Modules.Budget.Application.Mapping;

/// <summary>Converts stable numeric API enum values into Budget domain enums.</summary>
public static class BudgetEnumMapping
{
    public static BudgetScope ToDomainScope(int value) => value switch
    {
        (int)BudgetScope.Personal => BudgetScope.Personal,
        (int)BudgetScope.Household => BudgetScope.Household,
        _ => throw new ArgumentOutOfRangeException(nameof(value), value, "Unknown budget scope.")
    };

    public static BudgetEntryType ToDomainEntryType(int value) => value switch
    {
        (int)BudgetEntryType.Income => BudgetEntryType.Income,
        (int)BudgetEntryType.Expense => BudgetEntryType.Expense,
        _ => throw new ArgumentOutOfRangeException(nameof(value), value, "Unknown budget entry type.")
    };
}
