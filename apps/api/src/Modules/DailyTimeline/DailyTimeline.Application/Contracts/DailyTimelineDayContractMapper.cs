using System.Globalization;
using System.Text.Json;
using PersonalHub.Domain.DailyTimeline;
using PersonalHub.Modules.DailyTimeline.Contracts;
using PersonalHub.Modules.RecurringPlans.Contracts;

namespace PersonalHub.Modules.DailyTimeline.Application.Contracts;

internal static class DailyTimelineDayContractMapper
{
    /// <summary>Günde gösterilecek ama henüz kaydedilmemiş tekrar örnekleri.</summary>
    internal static IReadOnlyList<DailyTimelineActivity> PendingInstances(
        DateOnly date,
        DailyTimelineDay? day,
        IEnumerable<RecurringPlanOccurrenceDto> occurrences) =>
        occurrences
            .Where(occurrence =>
                day?.IsRecurringHandled(occurrence.RecurringPlanId) != true &&
                day?.Activities.Any(activity => activity.RecurringPlanId == occurrence.RecurringPlanId) != true)
            .Select(ToActivity)
            .ToList();

    internal static DailyTimelineDayDto? ToDto(DateOnly date, DailyTimelineDay? day, IEnumerable<RecurringPlanOccurrenceDto> occurrences)
    {
        var instances = PendingInstances(date, day, occurrences);
        if (day is null && instances.Count == 0) return null;

        var activities = (day?.Activities ?? [])
            .Select(activity => ToDto(activity, isRecurringInstance: false))
            .Concat(instances.Select(activity => ToDto(activity, isRecurringInstance: true)))
            // Saatli planlar başlangıca göre, "gün içinde" planları en sonda.
            .OrderBy(activity => activity.Start ?? "99:99", StringComparer.Ordinal)
            .ToList();

        return new DailyTimelineDayDto(
            date,
            (day?.WakeTime ?? DailyTimelineDay.DefaultWakeTime).ToString("HH:mm", CultureInfo.InvariantCulture),
            (day?.SleepTime ?? DailyTimelineDay.DefaultSleepTime).ToString("HH:mm", CultureInfo.InvariantCulture),
            activities,
            day?.UpdatedAt,
            day?.HandledRecurringPlanIds.ToList() ?? [],
            day?.Version ?? 0,
            AsUtc(day?.StartedAt),
            AsUtc(day?.ClosedAt),
            day?.Mood,
            day?.Note);
    }

    // SQL Server datetime2 Kind bilgisini saklamaz; istemciye "Z" ile UTC olarak gitsin.
    private static DateTime? AsUtc(DateTime? value) => value is { } instant ? DateTime.SpecifyKind(instant, DateTimeKind.Utc) : null;

    private static DailyTimelineActivityDto ToDto(DailyTimelineActivity activity, bool isRecurringInstance) => new(
        activity.Id,
        activity.Title,
        JsonNamingPolicy.CamelCase.ConvertName(activity.Type.ToString()),
        PlanContentMapper.FormatTime(activity.Start),
        PlanContentMapper.FormatTime(activity.End),
        activity.Note ?? string.Empty,
        activity.LinkedBookId,
        activity.LinkedBookTitle,
        activity.SourceRecordId,
        activity.SourceModuleKey,
        JsonNamingPolicy.CamelCase.ConvertName(activity.Status.ToString()),
        activity.PagesRead,
        activity.SourceLabel,
        activity.ExamType,
        PlanContentMapper.FormatTargetUnit(activity.TargetUnit),
        activity.TargetValue,
        activity.RecurringPlanId,
        activity.Category,
        isRecurringInstance);

    private static DailyTimelineActivity ToActivity(RecurringPlanOccurrenceDto occurrence) =>
        DailyTimelineActivity.Create(
            occurrence.ActivityId,
            PlanContentMapper.ToContent(new DailyTimelineActivityData(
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
                null,
                null,
                occurrence.SourceLabel,
                occurrence.ExamType,
                occurrence.TargetUnit,
                occurrence.TargetValue,
                occurrence.Category,
                occurrence.RecurringPlanId)),
            recurringPlanId: occurrence.RecurringPlanId);
}
