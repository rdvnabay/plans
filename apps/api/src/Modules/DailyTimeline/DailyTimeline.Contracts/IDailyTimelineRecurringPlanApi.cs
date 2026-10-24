namespace PersonalHub.Modules.DailyTimeline.Contracts;

/// <summary>DailyTimeline-owned operations consumed by the RecurringPlans module.</summary>
public interface IDailyTimelineRecurringPlanApi
{
    Task<DailyTimelineDayDto?> GetDayAsync(
        string userId,
        DateOnly targetDate,
        IReadOnlyList<DailyTimelineRecurringPlanContent> occurrences,
        CancellationToken cancellationToken = default);

    Task ReplaceSingleActivityAsync(
        string userId,
        DateOnly targetDate,
        Guid activityId,
        DailyTimelineRecurringPlanContent plan,
        bool appliesOnDate,
        DateTime now,
        CancellationToken cancellationToken = default);

    Task ApplyPlanChangeAsync(
        string userId,
        DateOnly targetDate,
        Guid previousPlanId,
        bool previousPlanAppliesOnDate,
        bool repeatEnds,
        DailyTimelineRecurringPlanContent? nextOccurrence,
        DailyTimelinePlanContent replacementContent,
        Guid? singleActivityId,
        DateTime now,
        CancellationToken cancellationToken = default);

    Task ReleaseInstanceAsync(
        string userId,
        DateOnly targetDate,
        Guid recurringPlanId,
        DateTime now,
        CancellationToken cancellationToken = default);
}
