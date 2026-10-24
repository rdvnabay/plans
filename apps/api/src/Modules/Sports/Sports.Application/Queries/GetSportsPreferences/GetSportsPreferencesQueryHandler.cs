using PersonalHub.Modules.Sports.Application.Abstractions;
using PersonalHub.Modules.Sports.Application.Contracts;

namespace PersonalHub.Modules.Sports.Application.Queries.GetSportsPreferences;

internal sealed class GetSportsPreferencesQueryHandler(ISportsPreferencesRepository repository)
{
    public async Task<SportsPreferencesResponse?> HandleAsync(GetSportsPreferencesQuery query, CancellationToken cancellationToken = default)
    {
        if (!Guid.TryParse(query.UserId, out var userId)) return null;
        return await repository.GetAsync(userId, cancellationToken);
    }
}
