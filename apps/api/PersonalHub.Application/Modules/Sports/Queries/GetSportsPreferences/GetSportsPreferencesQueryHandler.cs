using PersonalHub.Application.Modules.Sports.Abstractions;
using PersonalHub.Application.Modules.Sports.Contracts;

namespace PersonalHub.Application.Modules.Sports.Queries.GetSportsPreferences;

public sealed class GetSportsPreferencesQueryHandler(ISportsPreferencesRepository repository)
{
    public async Task<SportsPreferencesResponse?> HandleAsync(GetSportsPreferencesQuery query, CancellationToken cancellationToken = default)
    {
        if (!Guid.TryParse(query.UserId, out var userId)) return null;
        return await repository.GetAsync(userId, cancellationToken);
    }
}
