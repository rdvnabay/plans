using PersonalHub.Modules.Users.Application.Contracts;

namespace PersonalHub.Modules.Users.Application.Abstractions;

public interface IUserPreferencesRepository
{
    Task<IReadOnlyCollection<string>?> GetEnabledModuleKeysAsync(Guid userId, CancellationToken cancellationToken = default);
    Task<bool> UpdateEnabledModuleKeysAsync(Guid userId, IReadOnlyCollection<string> enabledModuleKeys, CancellationToken cancellationToken = default);
    Task<ExamPreparationPreferencesResponse?> GetExamPreparationAsync(Guid userId, CancellationToken cancellationToken = default);
    Task<bool> UpdateExamPreparationAsync(Guid userId, string examType, decimal? targetNet, DateOnly? examDate, CancellationToken cancellationToken = default);
    Task<bool> UpdateTimeZoneAsync(Guid userId, string timeZoneId, CancellationToken cancellationToken = default);
}
