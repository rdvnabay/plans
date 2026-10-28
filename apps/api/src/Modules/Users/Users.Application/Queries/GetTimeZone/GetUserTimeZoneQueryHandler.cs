using PersonalHub.Modules.Users.Application.Contracts;
using PersonalHub.Modules.Users.Contracts;

namespace PersonalHub.Modules.Users.Application.Queries.GetTimeZone;

public sealed class GetUserTimeZoneQueryHandler(IUserTimeZoneProvider timeZoneProvider)
{
    public async Task<UserPreferencesResponse> HandleAsync(GetUserTimeZoneQuery query, CancellationToken cancellationToken = default)
    {
        var timeZoneId = await timeZoneProvider.GetTimeZoneIdAsync(query.UserId, cancellationToken);
        return new UserPreferencesResponse(timeZoneId);
    }
}
