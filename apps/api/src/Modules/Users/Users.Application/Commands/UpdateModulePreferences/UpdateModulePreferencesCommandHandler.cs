using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.Users.Application.Abstractions;
using PersonalHub.Modules.Users.Application.Contracts;

namespace PersonalHub.Modules.Users.Application.Commands.UpdateModulePreferences;

internal sealed class UpdateModulePreferencesCommandHandler(
    IUserPreferencesRepository repository) : ICommandHandler<UpdateModulePreferencesCommand, IReadOnlyList<ModulePreference>?>
{
    /// <summary>Returns null when the caller has no user account to store preferences on.</summary>
    public async Task<IReadOnlyList<ModulePreference>?> HandleAsync(
        UpdateModulePreferencesCommand command,
        CancellationToken cancellationToken = default)
    {
        if (!Guid.TryParse(command.UserId, out var userId))
        {
            return null;
        }

        var enabledModuleKeys = command.EnabledModuleKeys;
        var catalogKeys = ModuleCatalog.All
            .Select(module => module.Key)
            .ToHashSet(StringComparer.OrdinalIgnoreCase);

        if (enabledModuleKeys.Any(key => !catalogKeys.Contains(key)))
        {
            throw new ArgumentException("Bilinmeyen bir modül anahtarı gönderildi.", nameof(command));
        }

        var enabled = enabledModuleKeys.ToHashSet(StringComparer.OrdinalIgnoreCase);
        foreach (var coreModule in ModuleCatalog.All.Where(module => module.IsCore))
        {
            enabled.Add(coreModule.Key);
        }

        if (!await repository.UpdateEnabledModuleKeysAsync(userId, enabled, cancellationToken))
        {
            return null;
        }

        return ModuleCatalog.All
            .Select(module => new ModulePreference(module.Key, enabled.Contains(module.Key)))
            .ToArray();
    }
}
