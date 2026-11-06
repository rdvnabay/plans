using PersonalHub.BuildingBlocks.Domain;

namespace PersonalHub.Domain.Health;

internal readonly record struct WeightMeasurementId(Guid Value)
{
    public static WeightMeasurementId New() => new(IdGenerator.New());

    public override string ToString() => Value.ToString();
}
