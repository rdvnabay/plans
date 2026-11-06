using PersonalHub.BuildingBlocks.Domain;

namespace PersonalHub.Domain.Tech;

public readonly record struct TechResourceId(Guid Value)
{
    public static TechResourceId New() => new(IdGenerator.New());

    public override string ToString() => Value.ToString();
}
