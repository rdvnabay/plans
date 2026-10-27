using PersonalHub.Modules.UserModules.Application.Abstractions;
using PersonalHub.Modules.UserModules.Application.Contracts;

namespace PersonalHub.Modules.UserModules.Application.Queries.GetUserModules;

public sealed class GetUserModulesQueryHandler(IUserModulesRepository repository)
{
    public async Task<UserModulesResponse> HandleAsync(GetUserModulesQuery query, CancellationToken cancellationToken = default)
    {
        // Callers without a user account (the development guest) get the default selection.
        if (!Guid.TryParse(query.UserId, out var userId)) return new(ModuleCatalog.All, ModuleCatalog.Defaults);

        var enabledKeys = await repository.GetEnabledModuleKeysAsync(userId, cancellationToken);
        var enabled = enabledKeys is null
            ? ModuleCatalog.All.Where(module => module.EnabledByDefault).Select(module => module.Key).ToHashSet(StringComparer.OrdinalIgnoreCase)
            : enabledKeys.Where(key => !string.Equals(key, ModuleCatalog.PreferenceVersionMarker, StringComparison.OrdinalIgnoreCase)).ToHashSet(StringComparer.OrdinalIgnoreCase);

        if (enabledKeys is not null && !enabledKeys.Contains(ModuleCatalog.PreferenceVersionMarker, StringComparer.OrdinalIgnoreCase))
            enabled.Add("daily-flow");

        foreach (var coreModule in ModuleCatalog.All.Where(module => module.IsCore)) enabled.Add(coreModule.Key);
        return new(ModuleCatalog.All, ModuleCatalog.All.Select(module => new ModulePreference(module.Key, enabled.Contains(module.Key))).ToArray());
    }
}
