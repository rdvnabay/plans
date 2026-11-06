using PersonalHub.BuildingBlocks.Domain;

namespace PersonalHub.Modules.RecurringPlans.Domain;

internal readonly record struct RecurringPlanId(Guid Value)
{
    public static RecurringPlanId New() => new(IdGenerator.New());

    public override string ToString() => Value.ToString();
}
