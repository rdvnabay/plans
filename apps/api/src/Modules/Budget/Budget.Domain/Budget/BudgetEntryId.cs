using PersonalHub.BuildingBlocks.Domain;

namespace PersonalHub.Modules.Budget.Domain.Budget;

internal readonly record struct BudgetEntryId(Guid Value)
{
    public static BudgetEntryId New() => new(IdGenerator.New());

    public override string ToString() => Value.ToString();
}
