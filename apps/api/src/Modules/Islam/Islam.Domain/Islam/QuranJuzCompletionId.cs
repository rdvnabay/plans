using PersonalHub.BuildingBlocks.Domain;

namespace PersonalHub.Domain.Islam;

internal readonly record struct QuranJuzCompletionId(Guid Value)
{
    public static QuranJuzCompletionId New() => new(IdGenerator.New());

    public override string ToString() => Value.ToString();
}
