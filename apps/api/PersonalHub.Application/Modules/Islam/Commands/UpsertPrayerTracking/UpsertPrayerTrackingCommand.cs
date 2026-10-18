using PersonalHub.Application.Modules.Islam.Contracts;

namespace PersonalHub.Application.Modules.Islam.Commands.UpsertPrayerTracking;

public sealed record UpsertPrayerTrackingCommand(string UserId, UpsertPrayerTrackingRequest Request);
