using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.Sports.Application.Contracts;

namespace PersonalHub.Modules.Sports.Application.Queries.GetSportsPreferences;

public sealed record GetSportsPreferencesQuery(string UserId) : IQuery<SportsPreferencesResponse?>;
