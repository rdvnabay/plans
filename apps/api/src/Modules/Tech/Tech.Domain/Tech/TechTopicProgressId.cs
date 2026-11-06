using PersonalHub.BuildingBlocks.Domain;

namespace PersonalHub.Domain.Tech;

internal readonly record struct TechTopicProgressId(Guid Value)
{
    public static TechTopicProgressId New() => new(IdGenerator.New());

    public override string ToString() => Value.ToString();
}
