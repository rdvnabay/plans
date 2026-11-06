using FluentValidation;
using PersonalHub.Domain.Language;

namespace PersonalHub.Modules.Languages.Api.Endpoints;

public sealed class RecordLanguageSessionRequestValidator : AbstractValidator<RecordLanguageSessionRequest>
{
    private static readonly string[] ActivityTypes = Enum.GetNames<LanguageActivityType>();

    public RecordLanguageSessionRequestValidator(TimeProvider? timeProvider = null)
    {
        var clock = timeProvider ?? TimeProvider.System;

        RuleFor(x => x.DurationMinutes)
            .InclusiveBetween(1, 1440);

        RuleFor(x => x.ActivityType)
            .Must(value => ActivityTypes.Contains(value, StringComparer.OrdinalIgnoreCase));

        RuleFor(x => x.Notes)
            .MaximumLength(2000);

        RuleFor(x => x.SessionDate)
            .Must(date => date!.Value <= clock.GetUtcNow().AddDays(1))
            .When(x => x.SessionDate.HasValue)
            .WithMessage("Gelecek bir tarihe pratik kaydedilemez.");
    }
}
