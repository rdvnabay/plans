using PersonalHub.Modules.RecurringPlans.Application.Abstractions;
using PersonalHub.Modules.RecurringPlans.Domain;

namespace PersonalHub.Modules.RecurringPlans.Application.Internal;

/// <summary>Clock for recurring-plan changes and the day a "from this day on" change applies to.</summary>
internal sealed class RecurringPlanCalendar(IRecurringPlanClock clock)
{
    public DateTime UtcNow() => clock.UtcNow();

    /// <summary>The user's calendar day in their own timezone.</summary>
    public Task<DateOnly> TodayAsync(string userId, CancellationToken cancellationToken = default) =>
        clock.TodayAsync(userId, cancellationToken);

    /// <summary>Defaults to the owner's today, never before the rule starts, and rejects days after the rule has ended.</summary>
    public async Task<DateOnly> ResolveChangeDateAsync(RecurringPlan rule, DateOnly? from, CancellationToken cancellationToken = default)
    {
        var date = from ?? await TodayAsync(rule.UserId, cancellationToken);
        if (date < rule.StartDate) date = rule.StartDate;
        if (rule.EndDate is { } end && date > end)
            throw new ArgumentException("Tekrarlayan plan bu tarihte sona ermiş.", nameof(from));
        return date;
    }
}
