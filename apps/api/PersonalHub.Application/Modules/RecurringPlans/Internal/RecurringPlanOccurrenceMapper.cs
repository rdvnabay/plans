using System.Globalization;
using System.Text.Json;
using PersonalHub.Application.Modules.RecurringPlans.Contracts;
using PersonalHub.Domain.RecurringPlans;
using PersonalHub.Modules.DailyTimeline.Contracts;
using PersonalHub.Modules.RecurringPlans.Contracts;

namespace PersonalHub.Application.Modules.RecurringPlans.Internal;

internal static class RecurringPlanOccurrenceMapper
{
    public static RecurringPlanOccurrenceDto ToOccurrence(RecurringPlan plan, DateOnly date) => new(
        plan.Id,
        RecurringPlan.InstanceId(plan.Id, date),
        plan.Title,
        JsonNamingPolicy.CamelCase.ConvertName(plan.Type.ToString()),
        plan.Start?.ToString("HH:mm", CultureInfo.InvariantCulture),
        plan.End?.ToString("HH:mm", CultureInfo.InvariantCulture),
        plan.Note ?? string.Empty,
        plan.LinkedBookId,
        plan.LinkedBookTitle,
        plan.SourceRecordId,
        plan.SourceModuleKey,
        plan.SourceLabel,
        plan.ExamType,
        plan.TargetUnit is { } unit ? JsonNamingPolicy.CamelCase.ConvertName(unit.ToString()) : null,
        plan.TargetValue,
        plan.Category);

    public static DailyTimelineRecurringPlanContent ToDailyTimelineContent(RecurringPlan plan, DateOnly date)
    {
        var occurrence = ToOccurrence(plan, date);
        return new DailyTimelineRecurringPlanContent(
            occurrence.RecurringPlanId,
            occurrence.ActivityId,
            occurrence.Title,
            occurrence.Type,
            occurrence.Start,
            occurrence.End,
            occurrence.Note,
            occurrence.LinkedBookId,
            occurrence.LinkedBookTitle,
            occurrence.SourceRecordId,
            occurrence.SourceModuleKey,
            occurrence.SourceLabel,
            occurrence.ExamType,
            occurrence.TargetUnit,
            occurrence.TargetValue,
            occurrence.Category);
    }

    public static DailyTimelineRecurringPlanContent ToDailyTimelineContent(
        RecurringPlanOccurrenceDto occurrence) => new(
            occurrence.RecurringPlanId,
            occurrence.ActivityId,
            occurrence.Title,
            occurrence.Type,
            occurrence.Start,
            occurrence.End,
            occurrence.Note,
            occurrence.LinkedBookId,
            occurrence.LinkedBookTitle,
            occurrence.SourceRecordId,
            occurrence.SourceModuleKey,
            occurrence.SourceLabel,
            occurrence.ExamType,
            occurrence.TargetUnit,
            occurrence.TargetValue,
            occurrence.Category);

    public static DailyTimelinePlanContent ToPlanContent(UpdateRecurringPlanRequest request) => new(
        request.Title,
        request.Type,
        request.Start,
        request.End,
        request.Note,
        request.LinkedBookId,
        request.LinkedBookTitle,
        request.SourceRecordId,
        request.SourceModuleKey,
        request.SourceLabel,
        request.ExamType,
        request.TargetUnit,
        request.TargetValue,
        request.Category);
}
