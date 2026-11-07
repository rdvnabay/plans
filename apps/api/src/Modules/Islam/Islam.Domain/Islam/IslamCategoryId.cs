using PersonalHub.BuildingBlocks.Domain;

namespace PersonalHub.Domain.Islam;

public readonly record struct IslamCategoryId(Guid Value)
{
    public static IslamCategoryId New() => new(IdGenerator.New());

    public override string ToString() => Value.ToString();
}
