using PersonalHub.BuildingBlocks.Domain;

namespace PersonalHub.Domain.Islam;

internal readonly record struct PrayerTrackingDayId(Guid Value)
{
    public static PrayerTrackingDayId New() => new(IdGenerator.New());

    public override string ToString() => Value.ToString();
}
