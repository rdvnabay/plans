using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.Users.Application.Contracts;

namespace PersonalHub.Modules.Users.Application.Commands.UpdateTimeZone;

public sealed record UpdateUserTimeZoneCommand(
    string UserId,
    string TimeZoneId) : ICommand<UserPreferencesResponse?>;
