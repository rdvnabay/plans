namespace PersonalHub.Modules.RecurringPlans.Application.Abstractions;

public interface IRecurringPlanClock
{
    DateTime UtcNow();
    Task<DateOnly> TodayAsync(string userId, CancellationToken cancellationToken = default);
}
