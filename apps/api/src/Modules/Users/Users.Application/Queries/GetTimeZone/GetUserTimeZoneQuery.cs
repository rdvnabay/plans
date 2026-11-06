using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.Users.Application.Contracts;

namespace PersonalHub.Modules.Users.Application.Queries.GetTimeZone;

public sealed record GetUserTimeZoneQuery(string UserId) : IQuery<UserPreferencesResponse>;
