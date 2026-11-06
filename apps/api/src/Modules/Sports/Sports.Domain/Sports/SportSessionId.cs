using PersonalHub.BuildingBlocks.Domain;

namespace PersonalHub.Domain.Sports;

internal readonly record struct SportSessionId(Guid Value)
{
    public static SportSessionId New() => new(IdGenerator.New());

    public override string ToString() => Value.ToString();
}
