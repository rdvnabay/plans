using PersonalHub.Modules.Islam.Application.Contracts;

namespace PersonalHub.Modules.Islam.Application.Commands.UpsertPrayerTracking;

public sealed record UpsertPrayerTrackingCommand(string UserId, UpsertPrayerTrackingRequest Request);
