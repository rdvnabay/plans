using PersonalHub.Modules.Sports.Application.Abstractions;
using PersonalHub.Modules.Sports.Application.Contracts;

namespace PersonalHub.Modules.Sports.Application.Queries.GetSportsPreferences;

public sealed class GetSportsPreferencesQueryHandler
{
    private readonly ISportsPreferencesRepository _repository;

    internal GetSportsPreferencesQueryHandler(ISportsPreferencesRepository repository)
    {
        _repository = repository;
    }
    public async Task<SportsPreferencesResponse?> HandleAsync(GetSportsPreferencesQuery query, CancellationToken cancellationToken = default)
    {
        if (!Guid.TryParse(query.UserId, out var userId)) return null;
        return await _repository.GetAsync(userId, cancellationToken);
    }
}
