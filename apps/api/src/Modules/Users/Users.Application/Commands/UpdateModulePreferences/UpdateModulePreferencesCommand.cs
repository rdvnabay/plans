using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.Users.Application.Contracts;

namespace PersonalHub.Modules.Users.Application.Commands.UpdateModulePreferences;

public sealed record UpdateModulePreferencesCommand(
    string UserId,
    IReadOnlyCollection<string> EnabledModuleKeys) : ICommand<IReadOnlyList<ModulePreference>?>;
