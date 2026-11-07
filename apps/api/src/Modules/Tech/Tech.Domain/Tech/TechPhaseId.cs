using PersonalHub.BuildingBlocks.Domain;

namespace PersonalHub.Domain.Tech;

public readonly record struct TechPhaseId(Guid Value)
{
    public static TechPhaseId New() => new(IdGenerator.New());

    public override string ToString() => Value.ToString();
}
