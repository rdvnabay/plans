using FluentValidation;
using PersonalHub.Domain.Language;

namespace PersonalHub.Application.Modules.Language.Contracts;

public sealed class RecordLanguageSessionRequestValidator : AbstractValidator<RecordLanguageSessionRequest>
{
    private static readonly string[] ActivityTypes = Enum.GetNames<LanguageActivityType>();

    public RecordLanguageSessionRequestValidator(TimeProvider? timeProvider = null)
    {
        var clock = timeProvider ?? TimeProvider.System;

        RuleFor(request => request.DurationMinutes).InclusiveBetween(1, 1440);
        RuleFor(request => request.ActivityType)
            .Must(value => ActivityTypes.Contains(value, StringComparer.OrdinalIgnoreCase));
        RuleFor(request => request.Notes).MaximumLength(2000);
        RuleFor(request => request.SessionDate)
            .Must(date => date!.Value <= clock.GetUtcNow().AddDays(1))
            .When(request => request.SessionDate.HasValue)
            .WithMessage("Gelecek bir tarihe pratik kaydedilemez.");
    }
}
