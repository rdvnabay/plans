using PersonalHub.BuildingBlocks.Domain;

namespace PersonalHub.Domain.Goals;

internal readonly record struct GoalId(
    Guid Value)
{
    public static GoalId New()
    {
        return new GoalId(IdGenerator.New());
    }

    public override string ToString()
    {
        return Value.ToString();
    }
}
