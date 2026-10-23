using System.Globalization;
using System.Text.Json;
using FluentValidation;
using PersonalHub.Domain.DailyTimeline;
using PersonalHub.Domain.SharedKernel;

namespace PersonalHub.Application.Modules.DailyTimeline;

/// <summary>Günlük etkinlik ve tekrarlayan plan isteklerinin ortak plan içeriği alanları.</summary>
public interface IPlanContentRequest
{
    string Title { get; }
    string Type { get; }
    /// <summary>"HH:mm"; "gün içinde" planlarında <see cref="End"/> ile birlikte boş.</summary>
    string? Start { get; }
    string? End { get; }
    string? Note { get; }
    Guid? LinkedBookId { get; }
    string? LinkedBookTitle { get; }
    string? SourceRecordId { get; }
    string? SourceModuleKey { get; }
    string? SourceLabel { get; }
    string? ExamType { get; }
    /// <summary>Geçerli <see cref="PlanTargetUnit"/> değeri; <see cref="TargetValue"/> ile birlikte verilir.</summary>
    string? TargetUnit { get; }
    int? TargetValue { get; }
    /// <summary>Gösterilen kategori (ör. "Kitaplar"); boşsa istemci bağlı modülden türetir.</summary>
    string? Category { get; }
}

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

/// <summary>Plan içeriği kuralları; etkinlik ve tekrar doğrulayıcıları <c>Include</c> ile kullanır.</summary>
public sealed class PlanContentRules<T> : AbstractValidator<T> where T : IPlanContentRequest
{
    // Derived from the enums PlanContentMapper parses into, so validation and parsing accept the same names.
    private static readonly string[] ActivityTypes = Enum.GetNames<DailyTimelineActivityType>();
    private static readonly string[] TargetUnits = Enum.GetNames<PlanTargetUnit>();
    private static readonly string TargetUnitsMessage =
        $"Hedef birimi {FormatAllowedTargetUnits(TargetUnits)} olmalıdır.";
    private const string LastMinuteOfDay = "23:59";

    public PlanContentRules()
    {
        RuleFor(request => request.Title).NotEmpty().MaximumLength(120);
        RuleFor(request => request.Type).Must(IsValidActivityType).WithMessage("Etkinlik türü geçerli değil.");
        RuleFor(request => request.Start).Must(IsValidTime).When(request => request.Start is not null)
            .WithMessage("Başlangıç saati HH:mm biçiminde olmalıdır.");
        RuleFor(request => request.End).Must(IsValidTime).When(request => request.End is not null)
            .WithMessage("Bitiş saati HH:mm biçiminde olmalıdır.");
        RuleFor(request => request).Must(request => string.IsNullOrWhiteSpace(request.Start) == string.IsNullOrWhiteSpace(request.End))
            .WithName("Start")
            .WithMessage("Başlangıç ve bitiş saati birlikte verilmelidir; saatsiz plan için ikisi de boş bırakılır.");
        RuleFor(request => request).Must(HaveValidDuration).WithName("End")
            .WithMessage("Etkinlik süresi 15 dakika ile 24 saat arasında olmalıdır.");
        RuleFor(request => request.Note).MaximumLength(180);
        RuleFor(request => request.LinkedBookTitle).MaximumLength(250);
        RuleFor(request => request.SourceRecordId).MaximumLength(150);
        RuleFor(request => request.SourceModuleKey).MaximumLength(50);
        RuleFor(request => request.SourceLabel).MaximumLength(250);
        RuleFor(request => request.ExamType).MaximumLength(20);
        RuleFor(request => request.Category).MaximumLength(60);
        RuleFor(request => request.TargetUnit).Must(unit => TargetUnits.Contains(unit, StringComparer.OrdinalIgnoreCase))
            .When(request => !string.IsNullOrWhiteSpace(request.TargetUnit))
            .WithMessage(TargetUnitsMessage);
        RuleFor(request => request.TargetValue).InclusiveBetween(1, 100_000).When(request => request.TargetValue.HasValue);
        RuleFor(request => request).Must(request => string.IsNullOrWhiteSpace(request.TargetUnit) == !request.TargetValue.HasValue)
            .WithName("TargetValue")
            .WithMessage("Hedef birimi ve miktarı birlikte verilmelidir.");
    }

    internal static bool IsValidTime(string? value) =>
        !string.IsNullOrWhiteSpace(value) &&
        TimeOnly.TryParseExact(value, "HH:mm", CultureInfo.InvariantCulture, DateTimeStyles.None, out _);

    internal static bool IsValidActivityType(string? value) => ActivityTypes.Contains(value, StringComparer.OrdinalIgnoreCase);

    private static bool HaveValidDuration(T request)
    {
        if (!IsValidTime(request.Start) || !IsValidTime(request.End)) return true;
        var minutes = (int)(PlanContentMapper.ParseTime(request.End!) - PlanContentMapper.ParseTime(request.Start!)).TotalMinutes;
        if (minutes <= 0) minutes += 1440;
        // Mobil istemci gün sonuna taşan planı 23:59'a kırpar (ör. 23:45–23:59); bu kısa süre kabul edilir.
        if (request.End == LastMinuteOfDay && minutes < 15) return true;
        return minutes is >= 15 and <= 1440;
    }

    private static string FormatAllowedTargetUnits(string[] units)
    {
        var names = units.Select(unit => JsonNamingPolicy.CamelCase.ConvertName(unit)).ToArray();
        return names.Length switch
        {
            0 => string.Empty,
            1 => names[0],
            2 => $"{names[0]} ya da {names[1]}",
            _ => $"{string.Join(", ", names[..^1])} ya da {names[^1]}"
        };
    }
}
