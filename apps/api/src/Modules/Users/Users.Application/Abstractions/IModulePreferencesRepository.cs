namespace PersonalHub.Modules.Users.Application.Abstractions;

public interface IModulePreferencesRepository
{
    Task<IReadOnlyCollection<string>?> GetEnabledModuleKeysAsync(Guid userId, CancellationToken cancellationToken = default);
    Task<bool> UpdateEnabledModuleKeysAsync(Guid userId, IReadOnlyCollection<string> enabledModuleKeys, CancellationToken cancellationToken = default);
}
