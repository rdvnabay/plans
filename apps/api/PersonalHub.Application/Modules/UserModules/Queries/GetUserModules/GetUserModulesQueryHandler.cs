using PersonalHub.Application.Modules.UserModules.Abstractions;
using PersonalHub.Application.Modules.UserModules.Contracts;

namespace PersonalHub.Application.Modules.UserModules.Queries.GetUserModules;

public sealed class GetUserModulesQueryHandler(IUserModulesRepository repository)
{
    public async Task<IReadOnlyList<ModulePreference>> HandleAsync(GetUserModulesQuery query, CancellationToken cancellationToken = default)
    {
        var userId = query.UserId;
        if (userId is null) return ModuleCatalog.Defaults;

        var enabledKeys = await repository.GetEnabledModuleKeysAsync(userId.Value, cancellationToken);
        var enabled = enabledKeys is null
            ? ModuleCatalog.All.Where(module => module.EnabledByDefault).Select(module => module.Key).ToHashSet(StringComparer.OrdinalIgnoreCase)
            : enabledKeys.Where(key => !string.Equals(key, ModuleCatalog.PreferenceVersionMarker, StringComparison.OrdinalIgnoreCase)).ToHashSet(StringComparer.OrdinalIgnoreCase);

        if (enabledKeys is not null && !enabledKeys.Contains(ModuleCatalog.PreferenceVersionMarker, StringComparer.OrdinalIgnoreCase))
            enabled.Add("daily-flow");

        foreach (var coreModule in ModuleCatalog.All.Where(module => module.IsCore)) enabled.Add(coreModule.Key);
        return ModuleCatalog.All.Select(module => new ModulePreference(module.Key, enabled.Contains(module.Key))).ToArray();
    }
}
