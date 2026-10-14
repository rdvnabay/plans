using System.Globalization;
using FluentValidation;

namespace PersonalHub.Application.Modules.DailyTimeline;

public sealed class SaveDailyTimelineDayRequestValidator : AbstractValidator<SaveDailyTimelineDayRequest>
{
    private static readonly string[] ActivityTypes = ["study", "reading", "sport", "language", "worship", "work", "break", "other"];

    public SaveDailyTimelineDayRequestValidator()
    {
        RuleFor(request => request.WakeTime).Must(IsValidTime).WithMessage("Uyanma saati HH:mm biçiminde olmalıdır.");
        RuleFor(request => request.SleepTime).Must(IsValidTime).WithMessage("Yatış saati HH:mm biçiminde olmalıdır.");
        RuleFor(request => request.Activities).Cascade(CascadeMode.Stop)
            .NotNull()
            .Must(activities => activities.Count <= 100)
            .WithMessage("Bir güne en fazla 100 etkinlik eklenebilir.")
            .Must(activities => activities.Select(activity => activity.Id).Distinct().Count() == activities.Count)
            .WithMessage("Etkinlik kimlikleri tekrar edemez.");
        RuleForEach(request => request.Activities).SetValidator(new DailyTimelineActivityRequestValidator());
    }

    internal static bool IsValidTime(string? value) =>
        !string.IsNullOrWhiteSpace(value) &&
        TimeOnly.TryParseExact(value, "HH:mm", CultureInfo.InvariantCulture, System.Globalization.DateTimeStyles.None, out _);

    internal static bool IsValidActivityType(string? value) => ActivityTypes.Contains(value, StringComparer.OrdinalIgnoreCase);
}

public sealed class DailyTimelineActivityRequestValidator : AbstractValidator<DailyTimelineActivityRequest>
{
    public DailyTimelineActivityRequestValidator()
    {
        RuleFor(activity => activity.Id).NotEmpty();
        RuleFor(activity => activity.Title).NotEmpty().MaximumLength(120);
        RuleFor(activity => activity.Type).Must(SaveDailyTimelineDayRequestValidator.IsValidActivityType)
            .WithMessage("Etkinlik türü geçerli değil.");
        RuleFor(activity => activity.Start).Must(SaveDailyTimelineDayRequestValidator.IsValidTime)
            .WithMessage("Başlangıç saati HH:mm biçiminde olmalıdır.");
        RuleFor(activity => activity.End).Must(SaveDailyTimelineDayRequestValidator.IsValidTime)
            .WithMessage("Bitiş saati HH:mm biçiminde olmalıdır.");
        RuleFor(activity => activity.Note).MaximumLength(180);
        RuleFor(activity => activity.LinkedBookTitle).MaximumLength(250);
        RuleFor(activity => activity.SourceRecordId).MaximumLength(150);
        RuleFor(activity => activity.SourceModuleKey).MaximumLength(50);
        RuleFor(activity => activity.Status).Must(status => status is null || status.Equals("planned", StringComparison.OrdinalIgnoreCase) || status.Equals("completed", StringComparison.OrdinalIgnoreCase))
            .WithMessage("Etkinlik durumu geçerli değil.");
        RuleFor(activity => activity.PagesRead).GreaterThanOrEqualTo(0).When(activity => activity.PagesRead.HasValue);
        RuleFor(activity => activity).Must(HaveValidDuration)
            .WithMessage("Etkinlik süresi 15 dakika ile 24 saat arasında olmalıdır.");
    }

    private static bool HaveValidDuration(DailyTimelineActivityRequest activity)
    {
        if (!SaveDailyTimelineDayRequestValidator.IsValidTime(activity.Start) ||
            !SaveDailyTimelineDayRequestValidator.IsValidTime(activity.End)) return true;

        TimeOnly.TryParseExact(activity.Start, "HH:mm", CultureInfo.InvariantCulture, DateTimeStyles.None, out var start);
        TimeOnly.TryParseExact(activity.End, "HH:mm", CultureInfo.InvariantCulture, DateTimeStyles.None, out var end);
        var minutes = (int)(end - start).TotalMinutes;
        if (minutes <= 0) minutes += 1440;
        return minutes is >= 15 and <= 1440;
    }
}
