using PersonalHub.BuildingBlocks.Domain;

namespace PersonalHub.Domain.Tech;

public readonly record struct TechTopicId(Guid Value)
{
    public static TechTopicId New() => new(IdGenerator.New());

    public override string ToString() => Value.ToString();
}
