using PersonalHub.BuildingBlocks.Domain;

namespace PersonalHub.Domain.Tech;

internal readonly record struct TechResourceProgressId(Guid Value)
{
    public static TechResourceProgressId New() => new(IdGenerator.New());

    public override string ToString() => Value.ToString();
}
