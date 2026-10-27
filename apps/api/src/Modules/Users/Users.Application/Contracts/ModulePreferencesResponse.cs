namespace PersonalHub.Modules.Users.Application.Contracts;

public sealed record ModulePreferencesResponse(IReadOnlyList<ModuleDefinition> Catalog, IReadOnlyList<ModulePreference> Preferences);
