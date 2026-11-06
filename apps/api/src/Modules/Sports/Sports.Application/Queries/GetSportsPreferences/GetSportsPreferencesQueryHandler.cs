using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.Sports.Application.Abstractions;
using PersonalHub.Modules.Sports.Application.Contracts;

namespace PersonalHub.Modules.Sports.Application.Queries.GetSportsPreferences;

internal sealed class GetSportsPreferencesQueryHandler : IQueryHandler<GetSportsPreferencesQuery, SportsPreferencesResponse?>
{
    private readonly ISportsPreferencesRepository _repository;

    public GetSportsPreferencesQueryHandler(ISportsPreferencesRepository repository)
    {
        _repository = repository;
    }
    public async Task<SportsPreferencesResponse?> HandleAsync(GetSportsPreferencesQuery query, CancellationToken cancellationToken = default)
    {
        if (!Guid.TryParse(query.UserId, out var userId)) return null;
        return await _repository.GetAsync(userId, cancellationToken);
    }
}
