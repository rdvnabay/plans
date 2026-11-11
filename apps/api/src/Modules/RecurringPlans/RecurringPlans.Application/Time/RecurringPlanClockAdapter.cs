using PersonalHub.BuildingBlocks.Application.Time;
using PersonalHub.Modules.RecurringPlans.Application.Abstractions;
using PersonalHub.Modules.Users.Contracts;

namespace PersonalHub.Modules.RecurringPlans.Application.Time;

internal sealed class RecurringPlanClockAdapter(TimeProvider timeProvider, IUserTimeZoneProvider timeZoneProvider) : IRecurringPlanClock
{
    public DateTime UtcNow() => timeProvider.GetUtcNow().UtcDateTime;

    public async Task<DateOnly> TodayAsync(string userId, CancellationToken cancellationToken = default)
    {
        var timeZoneId = await timeZoneProvider.GetTimeZoneIdAsync(userId, cancellationToken);
        return DateOnly.FromDateTime(PersonalHubTime.LocalNow(timeProvider, timeZoneId));
    }
}
