using PersonalHub.Application.Modules.DailyTimeline.Abstractions;
using PersonalHub.Application.Modules.DailyTimeline.Contracts;
using PersonalHub.Application.Modules.RecurringPlans.Abstractions;
using PersonalHub.Application.Modules.RecurringPlans.Contracts;
using PersonalHub.Application.Modules.RecurringPlans.Mapping;
using PersonalHub.Domain.RecurringPlans;

namespace PersonalHub.Application.Modules.RecurringPlans.Internal;

/// <summary>Response of a rule change: the resulting rule and the changed day as the client should now show it.</summary>
internal sealed class RecurringPlanChangeResultBuilder(IRecurringPlanRepository recurringPlans, IDailyTimelineRepository days)
{
    public async Task<RecurringPlanChangeDto> BuildAsync(string userId, RecurringPlan? plan, DateOnly date, CancellationToken cancellationToken)
    {
        var day = await days.GetAsync(userId, date, cancellationToken);
        var rules = await recurringPlans.ListActiveOnAsync(userId, date, cancellationToken);
        return new RecurringPlanChangeDto(
            plan is null ? null : RecurringPlanMapper.ToDto(plan),
            DailyTimelineDayContractMapper.ToDto(date, day, rules));
    }
}
