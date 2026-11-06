using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.Islam.Application.Contracts;

namespace PersonalHub.Modules.Islam.Application.Queries.GetPrayerTracking;

public sealed record GetPrayerTrackingQuery(
    string UserId,
    DateOnly From,
    DateOnly To) : IQuery<IReadOnlyList<PrayerTrackingDayDto>>;
