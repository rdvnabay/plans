using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.Users.Application.Contracts;
using PersonalHub.Modules.Users.Contracts;

namespace PersonalHub.Modules.Users.Application.Queries.GetTimeZone;

internal sealed class GetUserTimeZoneQueryHandler(
    IUserTimeZoneProvider timeZoneProvider) : IQueryHandler<GetUserTimeZoneQuery, UserPreferencesResponse>
{
    public async Task<UserPreferencesResponse> HandleAsync(
        GetUserTimeZoneQuery query,
        CancellationToken cancellationToken = default)
    {
        var timeZoneId = await timeZoneProvider.GetTimeZoneIdAsync(query.UserId, cancellationToken);
        return new UserPreferencesResponse(timeZoneId);
    }
}
