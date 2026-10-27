using System.Text.Json;
using Microsoft.AspNetCore.Identity;
using PersonalHub.Application.Exceptions;
using PersonalHub.Infrastructure.Data.Identity;
using PersonalHub.Modules.UserModules.Application.Abstractions;
using PersonalHub.Modules.UserModules.Application.Contracts;

namespace PersonalHub.Infrastructure.Repositories.UserModules;

public sealed class SqlUserModulesRepository(UserManager<PersonalHubUser> userManager) : IUserModulesRepository
{
    public async Task<IReadOnlyCollection<string>?> GetEnabledModuleKeysAsync(Guid userId, CancellationToken cancellationToken = default)
    {
        cancellationToken.ThrowIfCancellationRequested();
        var user = await userManager.FindByIdAsync(userId.ToString());
        if (user is null) return null;
        if (string.IsNullOrWhiteSpace(user.EnabledModuleKeysJson)) return null;

        try
        {
            return JsonSerializer.Deserialize<string[]>(user.EnabledModuleKeysJson) ?? [];
        }
        catch (JsonException)
        {
            return null;
        }
    }

    public async Task<bool> UpdateEnabledModuleKeysAsync(Guid userId, IReadOnlyCollection<string> enabledModuleKeys, CancellationToken cancellationToken = default)
    {
        cancellationToken.ThrowIfCancellationRequested();
        var user = await userManager.FindByIdAsync(userId.ToString());
        if (user is null) return false;

        user.EnabledModuleKeysJson = JsonSerializer.Serialize(enabledModuleKeys
            .Append(ModuleCatalog.PreferenceVersionMarker)
            .Distinct(StringComparer.OrdinalIgnoreCase)
            .Order(StringComparer.OrdinalIgnoreCase));
        var result = await userManager.UpdateAsync(user);
        if (!result.Succeeded)
        {
            if (result.Errors.Any(error => string.Equals(error.Code, nameof(IdentityErrorDescriber.ConcurrencyFailure), StringComparison.Ordinal)))
            {
                throw new ConflictException("Kullanıcı modül tercihleri başka bir yerde değiştirildi.");
            }

            throw new InvalidOperationException("Kullanıcı modül tercihleri kaydedilemedi.");
        }

        return true;
    }
}
