namespace PersonalHub.Application.Modules.UserModules.Abstractions;

public interface IUserModulesRepository
{
    Task<IReadOnlyCollection<string>?> GetEnabledModuleKeysAsync(Guid userId, CancellationToken cancellationToken = default);
    Task<bool> UpdateEnabledModuleKeysAsync(Guid userId, IReadOnlyCollection<string> enabledModuleKeys, CancellationToken cancellationToken = default);
}
