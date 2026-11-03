using PersonalHub.BuildingBlocks.Application.Time;
using PersonalHub.Modules.Users.Contracts;

namespace PersonalHub.Infrastructure.Time;

/// <summary>The current instant and the user's calendar day, read in the user's persisted IANA timezone.</summary>
public sealed class UserClock(TimeProvider timeProvider, IUserTimeZoneProvider timeZoneProvider)
{
    public DateTime UtcNow() => timeProvider.GetUtcNow().UtcDateTime;

    public Task<string> GetTimeZoneIdAsync(string userId, CancellationToken cancellationToken = default) =>
        timeZoneProvider.GetTimeZoneIdAsync(userId, cancellationToken);

    public async Task<DateOnly> TodayAsync(string userId, CancellationToken cancellationToken = default)
    {
        var timeZoneId = await GetTimeZoneIdAsync(userId, cancellationToken);
        return DateOnly.FromDateTime(PersonalHubTime.LocalNow(timeProvider, timeZoneId));
    }
}
