using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.Users.Application.Contracts;

namespace PersonalHub.Modules.Users.Application.Queries.GetModulePreferences;

public sealed record GetModulePreferencesQuery(string UserId) : IQuery<ModulePreferencesResponse>;
