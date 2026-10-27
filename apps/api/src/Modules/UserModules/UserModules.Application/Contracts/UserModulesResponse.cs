namespace PersonalHub.Modules.UserModules.Application.Contracts;

public sealed record UserModulesResponse(IReadOnlyList<ModuleDefinition> Catalog, IReadOnlyList<ModulePreference> Preferences);
