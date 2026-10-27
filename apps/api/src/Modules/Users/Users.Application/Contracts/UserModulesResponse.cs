namespace PersonalHub.Modules.Users.Application.Contracts;

public sealed record UserModulesResponse(IReadOnlyList<ModuleDefinition> Catalog, IReadOnlyList<ModulePreference> Preferences);
