namespace PersonalHub.Application.Modules.UserModules;

public sealed class GetUserModulesQueryHandler(IUserModulesRepository repository)
{
    public async Task<IReadOnlyList<ModulePreference>> HandleAsync(Guid? userId, CancellationToken cancellationToken = default)
    {
        if (userId is null) return ModuleCatalog.Defaults;

        var enabledKeys = await repository.GetEnabledModuleKeysAsync(userId.Value, cancellationToken);
        var enabled = enabledKeys is null
            ? ModuleCatalog.All.Where(module => module.EnabledByDefault).Select(module => module.Key).ToHashSet(StringComparer.OrdinalIgnoreCase)
            : enabledKeys.ToHashSet(StringComparer.OrdinalIgnoreCase);

        foreach (var coreModule in ModuleCatalog.All.Where(module => module.IsCore)) enabled.Add(coreModule.Key);
        return ModuleCatalog.All.Select(module => new ModulePreference(module.Key, enabled.Contains(module.Key))).ToArray();
    }
}
