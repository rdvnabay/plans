using PersonalHub.Application.Time;
using PersonalHub.Domain.Entities;

namespace PersonalHub.Application.Modules.RecurringPlans;

/// <summary>Clock for recurring-plan changes and the day a "from this day on" change applies to.</summary>
public sealed class RecurringPlanCalendar(TimeProvider timeProvider)
{
    public DateTime UtcNow() => timeProvider.GetUtcNow().UtcDateTime;

    public DateOnly Today() => DateOnly.FromDateTime(PersonalHubTime.LocalNow(timeProvider));

    /// <summary>Defaults to today, never before the rule starts, and rejects days after the rule has ended.</summary>
    public DateOnly ResolveChangeDate(RecurringPlan rule, DateOnly? from)
    {
        var date = from ?? Today();
        if (date < rule.StartDate) date = rule.StartDate;
        if (rule.EndDate is { } end && date > end)
            throw new ArgumentException("Tekrarlayan plan bu tarihte sona ermiş.", nameof(from));
        return date;
    }
}
