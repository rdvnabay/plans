using PersonalHub.BuildingBlocks.Domain;

namespace PersonalHub.Domain.DailyTimeline;

public readonly record struct DailyTimelineActivityId(Guid Value)
{
    public static DailyTimelineActivityId New() => new(IdGenerator.New());

    public override string ToString() => Value.ToString();
}
