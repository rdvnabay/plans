using PersonalHub.Modules.UserModules.Application.Abstractions;
using PersonalHub.Modules.UserModules.Application.Contracts;

namespace PersonalHub.Modules.UserModules.Application.Commands.UpdateUserModules;

public sealed class UpdateUserModulesCommandHandler(IUserModulesRepository repository)
{
    /// <summary>Returns null when the caller has no user account to store preferences on.</summary>
    public async Task<IReadOnlyList<ModulePreference>?> HandleAsync(UpdateUserModulesCommand command, CancellationToken cancellationToken = default)
    {
        if (!Guid.TryParse(command.UserId, out var userId)) return null;
        var enabledModuleKeys = command.EnabledModuleKeys;
        var catalogKeys = ModuleCatalog.All.Select(module => module.Key).ToHashSet(StringComparer.OrdinalIgnoreCase);
        if (enabledModuleKeys.Any(key => !catalogKeys.Contains(key)))
            throw new ArgumentException("Bilinmeyen bir modül anahtarı gönderildi.", nameof(command));

        var enabled = enabledModuleKeys.ToHashSet(StringComparer.OrdinalIgnoreCase);
        foreach (var coreModule in ModuleCatalog.All.Where(module => module.IsCore)) enabled.Add(coreModule.Key);

        if (!await repository.UpdateEnabledModuleKeysAsync(userId, enabled, cancellationToken)) return null;
        return ModuleCatalog.All.Select(module => new ModulePreference(module.Key, enabled.Contains(module.Key))).ToArray();
    }
}
