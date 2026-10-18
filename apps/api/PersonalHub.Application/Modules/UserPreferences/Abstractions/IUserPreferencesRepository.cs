using PersonalHub.Application.Modules.UserPreferences.Contracts;

namespace PersonalHub.Application.Modules.UserPreferences.Abstractions;

public interface IUserPreferencesRepository
{
    Task<ExamPreparationPreferencesResponse?> GetExamPreparationAsync(Guid userId, CancellationToken cancellationToken = default);
    Task<bool> UpdateExamPreparationAsync(Guid userId, UpdateExamPreparationPreferencesRequest request, CancellationToken cancellationToken = default);
    Task<bool> UpdateTimeZoneAsync(Guid userId, string timeZoneId, CancellationToken cancellationToken = default);
}
