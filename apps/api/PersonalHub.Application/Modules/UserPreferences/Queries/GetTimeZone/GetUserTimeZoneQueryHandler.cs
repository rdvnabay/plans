using PersonalHub.Application.Abstractions;
using PersonalHub.Application.Modules.UserPreferences.Contracts;

namespace PersonalHub.Application.Modules.UserPreferences.Queries.GetTimeZone;

public sealed class GetUserTimeZoneQueryHandler(IUserTimeZoneProvider timeZoneProvider)
{
    public async Task<UserPreferencesResponse> HandleAsync(GetUserTimeZoneQuery query, CancellationToken cancellationToken = default)
    {
        var timeZoneId = await timeZoneProvider.GetTimeZoneIdAsync(query.UserId, cancellationToken);
        return new UserPreferencesResponse(timeZoneId);
    }
}
