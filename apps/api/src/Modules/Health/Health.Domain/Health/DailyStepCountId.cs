using PersonalHub.BuildingBlocks.Domain;

namespace PersonalHub.Domain.Health;

internal readonly record struct DailyStepCountId(Guid Value)
{
    public static DailyStepCountId New() => new(IdGenerator.New());

    public override string ToString() => Value.ToString();
}
