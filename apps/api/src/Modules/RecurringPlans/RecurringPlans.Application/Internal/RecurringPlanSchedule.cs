using PersonalHub.Modules.RecurringPlans.Application.Abstractions;
using PersonalHub.Modules.RecurringPlans.Contracts;

namespace PersonalHub.Modules.RecurringPlans.Application.Internal;

internal sealed class RecurringPlanSchedule(IRecurringPlanRepository recurringPlans) : IRecurringPlanSchedule
{
    public async Task<IReadOnlyList<RecurringPlanOccurrenceDto>> ListActiveOnAsync(
        string userId,
        DateOnly date,
        CancellationToken cancellationToken = default)
    {
        var plans = await recurringPlans.ListActiveOnAsync(userId, date, cancellationToken);
        return plans.Where(plan => plan.AppliesOn(date)).Select(plan => RecurringPlanOccurrenceMapper.ToOccurrence(plan, date)).ToArray();
    }
}
