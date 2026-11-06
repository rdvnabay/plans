using PersonalHub.BuildingBlocks.Domain;

namespace PersonalHub.Domain.Sports;

internal readonly record struct PersonalRecordId(Guid Value)
{
    public static PersonalRecordId New() => new(IdGenerator.New());

    public override string ToString() => Value.ToString();
}
