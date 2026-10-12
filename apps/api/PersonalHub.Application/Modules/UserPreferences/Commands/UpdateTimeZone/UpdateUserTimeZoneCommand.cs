using PersonalHub.Application.Modules.UserPreferences.Contracts;

namespace PersonalHub.Application.Modules.UserPreferences.Commands.UpdateTimeZone;

public sealed record UpdateUserTimeZoneCommand(string UserId, UpdateUserTimeZoneRequest Request);
