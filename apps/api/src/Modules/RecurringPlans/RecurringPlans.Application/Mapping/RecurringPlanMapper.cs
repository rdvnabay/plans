using System.Globalization;
using System.Text.Json;
using PersonalHub.Modules.RecurringPlans.Application.Contracts;
using PersonalHub.Modules.RecurringPlans.Domain;

namespace PersonalHub.Modules.RecurringPlans.Application.Mapping;

internal static class RecurringPlanMapper
{
    public static RecurringPlanContent ToContent(IRecurringPlanInput request) => new(
        request.Title,
        Enum.Parse<RecurringPlanActivityType>(request.Type, ignoreCase: true),
        ParseOptionalTime(request.Start),
        ParseOptionalTime(request.End),
        request.Note,
        request.LinkedBookId,
        request.LinkedBookTitle,
        request.SourceRecordId,
        request.SourceModuleKey,
        request.SourceLabel,
        request.ExamType,
        string.IsNullOrWhiteSpace(request.TargetUnit) ? null : Enum.Parse<RecurringPlanTargetUnit>(request.TargetUnit, ignoreCase: true),
        request.TargetValue,
        request.Category);

    public static RecurringPlanDto ToDto(RecurringPlan plan) => new(
        plan.Id.Value,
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
