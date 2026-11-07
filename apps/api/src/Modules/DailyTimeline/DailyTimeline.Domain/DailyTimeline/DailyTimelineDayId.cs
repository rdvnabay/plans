using PersonalHub.BuildingBlocks.Domain;

namespace PersonalHub.Domain.DailyTimeline;

public readonly record struct DailyTimelineDayId(Guid Value)
{
    public static DailyTimelineDayId New() => new(IdGenerator.New());

    public override string ToString() => Value.ToString();
}
