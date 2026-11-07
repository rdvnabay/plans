using PersonalHub.BuildingBlocks.Domain;

namespace PersonalHub.Domain.Islam;

public readonly record struct IslamTopicId(Guid Value)
{
    public static IslamTopicId New() => new(IdGenerator.New());

    public override string ToString() => Value.ToString();
}
