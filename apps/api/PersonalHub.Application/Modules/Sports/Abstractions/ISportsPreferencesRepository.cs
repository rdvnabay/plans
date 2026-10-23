using PersonalHub.Application.Modules.Sports.Contracts;

namespace PersonalHub.Application.Modules.Sports.Abstractions;

public interface ISportsPreferencesRepository
{
    Task<SportsPreferencesResponse?> GetAsync(Guid userId, CancellationToken cancellationToken = default);
    Task<bool> UpdateAsync(Guid userId, UpdateSportsPreferencesRequest request, CancellationToken cancellationToken = default);
}
