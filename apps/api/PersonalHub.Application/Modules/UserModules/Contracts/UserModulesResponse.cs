namespace PersonalHub.Application.Modules.UserModules.Contracts;

public sealed record UserModulesResponse(IReadOnlyList<ModuleDefinition> Catalog, IReadOnlyList<ModulePreference> Preferences);
