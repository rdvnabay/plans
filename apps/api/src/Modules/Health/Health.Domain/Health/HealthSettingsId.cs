using PersonalHub.BuildingBlocks.Domain;

namespace PersonalHub.Domain.Health;

internal readonly record struct HealthSettingsId(Guid Value)
{
    public static HealthSettingsId New() => new(IdGenerator.New());

    public override string ToString() => Value.ToString();
}
