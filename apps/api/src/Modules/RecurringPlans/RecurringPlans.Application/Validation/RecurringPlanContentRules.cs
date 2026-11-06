using System.Globalization;
using System.Text.Json;
using FluentValidation;
using PersonalHub.Modules.RecurringPlans.Application.Contracts;
using PersonalHub.Modules.RecurringPlans.Domain;

namespace PersonalHub.Modules.RecurringPlans.Application.Validation;

internal sealed class RecurringPlanContentRules<TInput> : AbstractValidator<TInput>
    where TInput : IRecurringPlanInput
{
    private static readonly string[] ActivityTypes = Enum.GetNames<RecurringPlanActivityType>();
    private static readonly string[] TargetUnits = Enum.GetNames<RecurringPlanTargetUnit>();

    public RecurringPlanContentRules()
    {
        RuleFor(request => request.Title)
            .NotEmpty()
            .MaximumLength(120);

        RuleFor(request => request.Type)
            .Must(value => ActivityTypes.Contains(value, StringComparer.OrdinalIgnoreCase))
            .WithMessage("Etkinlik türü geçerli değil.");

        RuleFor(request => request.Start)
            .Must(IsValidTime)
            .When(request => request.Start is not null)
            .WithMessage("Başlangıç saati HH:mm biçiminde olmalıdır.");

        RuleFor(request => request.End)
            .Must(IsValidTime)
            .When(request => request.End is not null)
            .WithMessage("Bitiş saati HH:mm biçiminde olmalıdır.");

        RuleFor(request => request)
            .Must(request => string.IsNullOrWhiteSpace(request.Start) == string.IsNullOrWhiteSpace(request.End))
            .WithName("Start")
            .WithMessage("Başlangıç ve bitiş saati birlikte verilmelidir; saatsiz plan için ikisi de boş bırakılır.");

        RuleFor(request => request)
            .Must(HaveValidDuration)
            .WithName("End")
            .WithMessage("Etkinlik süresi 15 dakika ile 24 saat arasında olmalıdır.");

        RuleFor(request => request.Note)
            .MaximumLength(180);

        RuleFor(request => request.LinkedBookTitle)
            .MaximumLength(250);

        RuleFor(request => request.SourceRecordId)
            .MaximumLength(150);

        RuleFor(request => request.SourceModuleKey)
            .MaximumLength(50);

        RuleFor(request => request.SourceLabel)
            .MaximumLength(250);

        RuleFor(request => request.ExamType)
            .MaximumLength(20);

        RuleFor(request => request.Category)
            .MaximumLength(60);

        RuleFor(request => request.TargetUnit)
            .Must(unit => TargetUnits.Contains(unit, StringComparer.OrdinalIgnoreCase))
            .When(request => !string.IsNullOrWhiteSpace(request.TargetUnit))
            .WithMessage($"Hedef birimi {FormatAllowedTargetUnits()} olmalıdır.");

        RuleFor(request => request.TargetValue)
            .InclusiveBetween(1, 100_000)
            .When(request => request.TargetValue.HasValue);

        RuleFor(request => request)
            .Must(request => string.IsNullOrWhiteSpace(request.TargetUnit) == !request.TargetValue.HasValue)
            .WithName("TargetValue")
            .WithMessage("Hedef birimi ve miktarı birlikte verilmelidir.");
    }

    private static bool IsValidTime(string? value) =>
        !string.IsNullOrWhiteSpace(value) &&
        TimeOnly.TryParseExact(value, "HH:mm", CultureInfo.InvariantCulture, DateTimeStyles.None, out _);

    private static bool HaveValidDuration(TInput request)
    {
        if (!IsValidTime(request.Start) || !IsValidTime(request.End))
        {
            return true;
        }

        var start = TimeOnly.ParseExact(request.Start!, "HH:mm", CultureInfo.InvariantCulture);
        var end = TimeOnly.ParseExact(request.End!, "HH:mm", CultureInfo.InvariantCulture);
        var minutes = (int)(end - start).TotalMinutes;

        if (minutes <= 0)
        {
            minutes += 1440;
        }

        if (string.Equals(request.End, "23:59", StringComparison.Ordinal) && minutes < 15)
        {
            return true;
        }

        return minutes is >= 15 and <= 1440;
    }

    private static string FormatAllowedTargetUnits()
    {
        var names = TargetUnits.Select(JsonNamingPolicy.CamelCase.ConvertName).ToArray();

        return names.Length switch
        {
            0 => string.Empty,
            1 => names[0],
            2 => $"{names[0]} ya da {names[1]}",
            _ => $"{string.Join(", ", names[..^1])} ya da {names[^1]}"
        };
    }
}
