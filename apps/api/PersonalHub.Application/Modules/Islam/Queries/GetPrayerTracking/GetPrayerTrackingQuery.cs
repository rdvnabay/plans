namespace PersonalHub.Application.Modules.Islam.Queries.GetPrayerTracking;

public sealed record GetPrayerTrackingQuery(string UserId, DateOnly From, DateOnly To);
