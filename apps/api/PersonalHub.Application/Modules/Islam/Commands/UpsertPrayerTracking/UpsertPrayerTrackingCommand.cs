using PersonalHub.Application.DTOs;

namespace PersonalHub.Application.Modules.Islam.Commands.UpsertPrayerTracking;

public sealed record UpsertPrayerTrackingCommand(string UserId, UpsertPrayerTrackingRequest Request);
