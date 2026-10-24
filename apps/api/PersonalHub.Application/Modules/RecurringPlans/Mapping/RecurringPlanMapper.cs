using System.Globalization;
using System.Text.Json;
using PersonalHub.Application.Modules.RecurringPlans.Contracts;
using PersonalHub.Domain.DailyTimeline;
using PersonalHub.Domain.RecurringPlans;
using PersonalHub.Domain.SharedKernel;

namespace PersonalHub.Application.Modules.RecurringPlans.Mapping;

internal static class RecurringPlanMapper
{
    public static PlanContent ToContent(IRecurringPlanContentRequest request) => new(
        request.Title,
        Enum.Parse<DailyTimelineActivityType>(request.Type, ignoreCase: true),
        ParseOptionalTime(request.Start),
        ParseOptionalTime(request.End),
        request.Note,
        request.LinkedBookId,
        request.LinkedBookTitle,
        request.SourceRecordId,
        request.SourceModuleKey,
        request.SourceLabel,
        request.ExamType,
        string.IsNullOrWhiteSpace(request.TargetUnit) ? null : Enum.Parse<PlanTargetUnit>(request.TargetUnit, ignoreCase: true),
        request.TargetValue,
        request.Category);

    public static RecurringPlanDto ToDto(RecurringPlan plan) => new(
        plan.Id,
        plan.Title,
        JsonNamingPolicy.CamelCase.ConvertName(plan.Type.ToString()),
        FormatTime(plan.Start),
        FormatTime(plan.End),
        plan.Note ?? string.Empty,
        plan.LinkedBookId,
        plan.LinkedBookTitle,
        plan.SourceRecordId,
        plan.SourceModuleKey,
        plan.SourceLabel,
        plan.ExamType,
        plan.TargetUnit is { } unit ? JsonNamingPolicy.CamelCase.ConvertName(unit.ToString()) : null,
        plan.TargetValue,
        plan.Weekdays,
        plan.Category,
        plan.StartDate,
        plan.EndDate,
        plan.CreatedAt,
        plan.UpdatedAt);

    private static TimeOnly? ParseOptionalTime(string? value) =>
        string.IsNullOrWhiteSpace(value) ? null : TimeOnly.ParseExact(value, "HH:mm", CultureInfo.InvariantCulture);

    private static string? FormatTime(TimeOnly? value) => value?.ToString("HH:mm", CultureInfo.InvariantCulture);
}
