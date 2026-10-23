using PersonalHub.Application.Modules.Sports.Contracts;

namespace PersonalHub.Application.Modules.Sports.Commands.UpdateSportsPreferences;

public sealed record UpdateSportsPreferencesCommand(string UserId, UpdateSportsPreferencesRequest Request);
