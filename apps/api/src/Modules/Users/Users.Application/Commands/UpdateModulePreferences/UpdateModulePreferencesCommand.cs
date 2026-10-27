namespace PersonalHub.Modules.Users.Application.Commands.UpdateModulePreferences;

public sealed record UpdateModulePreferencesCommand(string UserId, IReadOnlyCollection<string> EnabledModuleKeys);
