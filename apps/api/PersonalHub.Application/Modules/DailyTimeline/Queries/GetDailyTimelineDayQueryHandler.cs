using System.Globalization;
using System.Text.Json;
using PersonalHub.Application.Modules.RecurringPlans;
using PersonalHub.Domain.DailyTimeline;
using PersonalHub.Domain.RecurringPlans;

namespace PersonalHub.Application.Modules.DailyTimeline.Queries;

public sealed class GetDailyTimelineDayQueryHandler(
    IDailyTimelineRepository repository,
    IRecurringPlanRepository recurringPlans)
{
    /// <summary>Kayıtlı gün + o gün geçerli tekrar örnekleri. İkisi de yoksa null.</summary>
    public async Task<DailyTimelineDayDto?> HandleAsync(string userId, DateOnly date, CancellationToken cancellationToken = default)
    {
        var day = await repository.GetAsync(userId, date, cancellationToken);
        var rules = await recurringPlans.ListActiveOnAsync(userId, date, cancellationToken);
        return ToDto(date, day, rules);
    }

    /// <summary>Günde gösterilecek ama henüz kaydedilmemiş tekrar örnekleri.</summary>
    public static IReadOnlyList<DailyTimelineActivity> PendingInstances(
        DateOnly date,
        DailyTimelineDay? day,
        IEnumerable<RecurringPlan> rules) =>
        rules
            .Where(rule => rule.AppliesOn(date) &&
                           day?.IsRecurringHandled(rule.Id) != true &&
                           day?.Activities.Any(activity => activity.RecurringPlanId == rule.Id) != true)
            .Select(rule => rule.CreateInstance(date))
            .ToList();

    internal static DailyTimelineDayDto? ToDto(DateOnly date, DailyTimelineDay? day, IEnumerable<RecurringPlan> rules)
    {
        var instances = PendingInstances(date, day, rules);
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

    internal static DailyTimelineActivityDto ToDto(DailyTimelineActivity activity, bool isRecurringInstance) => new(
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
}
