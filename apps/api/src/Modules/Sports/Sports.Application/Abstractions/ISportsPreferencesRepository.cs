using PersonalHub.Modules.Sports.Application.Contracts;

namespace PersonalHub.Modules.Sports.Application.Abstractions;

public interface ISportsPreferencesRepository
{
    Task<SportsPreferencesResponse?> GetAsync(Guid userId, CancellationToken cancellationToken = default);
    Task<bool> UpdateAsync(Guid userId, int? weeklyMinutesGoal, IReadOnlyCollection<SportPlanPreferenceResponse> plans, CancellationToken cancellationToken = default);
}
