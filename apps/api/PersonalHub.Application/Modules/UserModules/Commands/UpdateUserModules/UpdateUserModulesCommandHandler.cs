using PersonalHub.Application.Modules.UserModules.Abstractions;
using PersonalHub.Application.Modules.UserModules.Contracts;

namespace PersonalHub.Application.Modules.UserModules.Commands.UpdateUserModules;

public sealed class UpdateUserModulesCommandHandler(IUserModulesRepository repository)
{
    public async Task<IReadOnlyList<ModulePreference>?> HandleAsync(UpdateUserModulesCommand command, CancellationToken cancellationToken = default)
    {
        var (userId, enabledModuleKeys) = (command.UserId, command.EnabledModuleKeys);
        var catalogKeys = ModuleCatalog.All.Select(module => module.Key).ToHashSet(StringComparer.OrdinalIgnoreCase);
        if (enabledModuleKeys.Any(key => !catalogKeys.Contains(key)))
            throw new ArgumentException("Bilinmeyen bir modül anahtarı gönderildi.", nameof(command));

        var enabled = enabledModuleKeys.ToHashSet(StringComparer.OrdinalIgnoreCase);
        foreach (var coreModule in ModuleCatalog.All.Where(module => module.IsCore)) enabled.Add(coreModule.Key);

        if (!await repository.UpdateEnabledModuleKeysAsync(userId, enabled, cancellationToken)) return null;
        return ModuleCatalog.All.Select(module => new ModulePreference(module.Key, enabled.Contains(module.Key))).ToArray();
    }
}
