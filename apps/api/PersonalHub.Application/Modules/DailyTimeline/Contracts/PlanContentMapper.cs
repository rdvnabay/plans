using System.Globalization;
using System.Text.Json;
using PersonalHub.Domain.DailyTimeline;
using PersonalHub.Domain.SharedKernel;

namespace PersonalHub.Application.Modules.DailyTimeline.Contracts;

public static class PlanContentMapper
{
    public static PlanContent ToContent(IPlanContentRequest request) => new(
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

    public static TimeOnly ParseTime(string value) => TimeOnly.ParseExact(value, "HH:mm", CultureInfo.InvariantCulture);

    public static string? FormatTime(TimeOnly? value) => value?.ToString("HH:mm", CultureInfo.InvariantCulture);

    public static string? FormatTargetUnit(PlanTargetUnit? value) =>
        value.HasValue ? JsonNamingPolicy.CamelCase.ConvertName(value.Value.ToString()) : null;

    private static TimeOnly? ParseOptionalTime(string? value) => string.IsNullOrWhiteSpace(value) ? null : ParseTime(value);
}
