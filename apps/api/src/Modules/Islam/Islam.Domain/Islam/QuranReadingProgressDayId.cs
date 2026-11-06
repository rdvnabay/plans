using PersonalHub.BuildingBlocks.Domain;

namespace PersonalHub.Domain.Islam;

internal readonly record struct QuranReadingProgressDayId(Guid Value)
{
    public static QuranReadingProgressDayId New() => new(IdGenerator.New());

    public override string ToString() => Value.ToString();
}
