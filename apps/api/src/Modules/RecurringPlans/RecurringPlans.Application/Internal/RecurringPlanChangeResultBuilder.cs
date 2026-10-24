using PersonalHub.Modules.DailyTimeline.Contracts;
using PersonalHub.Modules.RecurringPlans.Application.Contracts;
using PersonalHub.Modules.RecurringPlans.Application.Mapping;
using PersonalHub.Modules.RecurringPlans.Contracts;
using PersonalHub.Modules.RecurringPlans.Domain;

namespace PersonalHub.Modules.RecurringPlans.Application.Internal;

/// <summary>Response of a rule change: the resulting rule and the changed day as the client should now show it.</summary>
internal sealed class RecurringPlanChangeResultBuilder(
    IRecurringPlanSchedule schedule,
    IDailyTimelineRecurringPlanApi dailyTimeline)
{
    public async Task<RecurringPlanChangeDto> BuildAsync(string userId, RecurringPlan? plan, DateOnly date, CancellationToken cancellationToken)
    {
        var occurrences = await schedule.ListActiveOnAsync(userId, date, cancellationToken);
        return new RecurringPlanChangeDto(
            plan is null ? null : RecurringPlanMapper.ToDto(plan),
            await dailyTimeline.GetDayAsync(
                userId,
                date,
                occurrences.Select(RecurringPlanOccurrenceMapper.ToDailyTimelineContent).ToArray(),
                cancellationToken));
    }
}
