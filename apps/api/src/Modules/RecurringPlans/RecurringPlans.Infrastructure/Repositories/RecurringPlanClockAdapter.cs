using PersonalHub.Infrastructure.Time;
using PersonalHub.Modules.RecurringPlans.Application.Abstractions;

namespace PersonalHub.Modules.RecurringPlans.Infrastructure.Repositories;

internal sealed class RecurringPlanClockAdapter(UserClock clock) : IRecurringPlanClock
{
    public DateTime UtcNow() => clock.UtcNow();

    public Task<DateOnly> TodayAsync(string userId, CancellationToken cancellationToken = default) =>
        clock.TodayAsync(userId, cancellationToken);
}
