namespace PersonalHub.Modules.Islam.Application.Queries.GetPrayerTracking;

public sealed record GetPrayerTrackingQuery(string UserId, DateOnly From, DateOnly To);
