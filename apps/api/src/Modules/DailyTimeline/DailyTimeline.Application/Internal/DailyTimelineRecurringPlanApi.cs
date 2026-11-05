using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.Domain.DailyTimeline;
using PersonalHub.Modules.DailyTimeline.Domain.Abstractions;
using PersonalHub.Modules.DailyTimeline.Application.Contracts;
using PersonalHub.Modules.DailyTimeline.Contracts;
using PersonalHub.Modules.RecurringPlans.Contracts;

namespace PersonalHub.Modules.DailyTimeline.Application.Internal;

internal sealed class DailyTimelineRecurringPlanApi(
    IDailyTimelineRepository days) : IDailyTimelineRecurringPlanApi
{
    public async Task<DailyTimelineDayDto?> GetDayAsync(
        string userId,
        DateOnly date,
        IReadOnlyList<DailyTimelineRecurringPlanContent> occurrences,
        CancellationToken cancellationToken = default)
    {
        var day = await days.GetAsync(userId, date, cancellationToken);
        return DailyTimelineDayContractMapper.ToDto(date, day, occurrences.Select(ToOccurrence));
    }

    public async Task ReplaceSingleActivityAsync(
        string userId,
        DateOnly date,
        Guid activityId,
        DailyTimelineRecurringPlanContent plan,
        bool appliesOnDate,
        DateTime now,
        CancellationToken cancellationToken = default)
    {
        var day = await days.GetAsync(userId, date, cancellationToken);
        var activity = day?.Activities.FirstOrDefault(item => item.Id == activityId)
            ?? throw new UseCaseException(DailyTimelineErrors.ActivityNotFound);
        var content = ToContent(plan);
        if (!appliesOnDate)
            activity.Update(content, activity.Status, activity.PagesRead);
        else if (activity.Status == DailyTimelineActivityStatus.Completed)
        {
            activity.LinkToRecurringPlan(plan.RecurringPlanId, content);
            day!.MarkRecurringHandled([plan.RecurringPlanId]);
        }
        else
            day!.RemoveActivity(activity.Id, now);

        day!.IncrementVersion();
    }

    public async Task ApplyPlanChangeAsync(
        string userId,
        DateOnly date,
        Guid previousPlanId,
        bool previousPlanAppliesOnDate,
        bool repeatEnds,
        DailyTimelineRecurringPlanContent? nextOccurrence,
        DailyTimelinePlanContent replacementContent,
        Guid? singleActivityId,
        DateTime now,
        CancellationToken cancellationToken = default)
    {
        var day = await days.GetAsync(userId, date, cancellationToken);
        var materialized = day?.Activities.FirstOrDefault(item => item.RecurringPlanId == previousPlanId);
        if (repeatEnds)
        {
            if (materialized is not null)
            {
                materialized.LinkToRecurringPlan(null, ToContent(replacementContent));
            }
            else if (previousPlanAppliesOnDate && day?.IsRecurringHandled(previousPlanId) != true)
            {
                day ??= DailyTimelineDay.CreateEmpty(Guid.CreateVersion7(), userId, date, now);
                day.AddActivity(DailyTimelineActivity.Create(
                    singleActivityId is { } id && id != Guid.Empty ? id : Guid.CreateVersion7(),
                    ToContent(replacementContent)), now);
                days.Add(day);
            }
        }
        else if (materialized is not null && nextOccurrence is not null)
        {
            materialized.LinkToRecurringPlan(nextOccurrence.RecurringPlanId, ToContent(nextOccurrence));
            day!.MarkRecurringHandled([nextOccurrence.RecurringPlanId]);
        }
        else if (materialized is not null)
        {
            day!.ReleaseRecurringInstance(materialized, now);
        }
    }

    public async Task ReleaseInstanceAsync(
        string userId,
        DateOnly date,
        Guid recurringPlanId,
        DateTime now,
        CancellationToken cancellationToken = default)
    {
        var day = await days.GetAsync(userId, date, cancellationToken);
        var activity = day?.Activities.FirstOrDefault(item => item.RecurringPlanId == recurringPlanId);
        if (activity is null) return;
        day!.ReleaseRecurringInstance(activity, now);
    }

    private static RecurringPlanOccurrenceDto ToOccurrence(DailyTimelineRecurringPlanContent plan) => new(
        plan.RecurringPlanId, plan.ActivityId, plan.Title, plan.Type, plan.Start, plan.End, plan.Note,
        plan.LinkedBookId, plan.LinkedBookTitle, plan.SourceRecordId, plan.SourceModuleKey, plan.SourceLabel,
        plan.ExamType, plan.TargetUnit, plan.TargetValue, plan.Category);

    private static PersonalHub.Domain.DailyTimeline.PlanContent ToContent(DailyTimelineRecurringPlanContent plan) =>
        PlanContentMapper.ToContent(new SaveDailyTimelineActivityRequest(
            plan.Title, plan.Type, plan.Start, plan.End, plan.Note, plan.LinkedBookId, plan.LinkedBookTitle,
            plan.SourceRecordId, plan.SourceModuleKey, plan.SourceLabel, plan.ExamType, plan.TargetUnit,
            plan.TargetValue, Category: plan.Category));

    private static PersonalHub.Domain.DailyTimeline.PlanContent ToContent(DailyTimelinePlanContent plan) =>
        PlanContentMapper.ToContent(new SaveDailyTimelineActivityRequest(
            plan.Title, plan.Type, plan.Start, plan.End, plan.Note, plan.LinkedBookId, plan.LinkedBookTitle,
            plan.SourceRecordId, plan.SourceModuleKey, plan.SourceLabel, plan.ExamType, plan.TargetUnit,
            plan.TargetValue, Category: plan.Category));
}
