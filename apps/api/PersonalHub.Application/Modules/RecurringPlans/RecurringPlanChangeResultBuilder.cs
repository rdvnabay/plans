using PersonalHub.Application.Modules.DailyTimeline;
using PersonalHub.Application.Modules.DailyTimeline.Queries;
using PersonalHub.Domain.RecurringPlans;

namespace PersonalHub.Application.Modules.RecurringPlans;

/// <summary>Response of a rule change: the resulting rule and the changed day as the client should now show it.</summary>
public sealed class RecurringPlanChangeResultBuilder(IRecurringPlanRepository recurringPlans, IDailyTimelineRepository days)
{
    public async Task<RecurringPlanChangeDto> BuildAsync(string userId, RecurringPlan? plan, DateOnly date, CancellationToken cancellationToken)
    {
        var day = await days.GetAsync(userId, date, cancellationToken);
        var rules = await recurringPlans.ListActiveOnAsync(userId, date, cancellationToken);
        return new RecurringPlanChangeDto(
            plan is null ? null : RecurringPlanMapper.ToDto(plan),
            GetDailyTimelineDayQueryHandler.ToDto(date, day, rules));
    }
}
