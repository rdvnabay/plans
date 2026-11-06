using FluentValidation;
using PersonalHub.Domain.Language;

namespace PersonalHub.Modules.Languages.Application.Commands.RecordSession;

public sealed class RecordLanguageSessionCommandValidator : AbstractValidator<RecordLanguageSessionCommand>
{
    private static readonly string[] ActivityTypes = Enum.GetNames<LanguageActivityType>();

    public RecordLanguageSessionCommandValidator(TimeProvider? timeProvider = null)
    {
        var clock = timeProvider ?? TimeProvider.System;

        RuleFor(command => command.DurationMinutes)
            .InclusiveBetween(1, 1440);

        RuleFor(command => command.ActivityType)
            .Must(value => ActivityTypes.Contains(value, StringComparer.OrdinalIgnoreCase));

        RuleFor(command => command.Notes)
            .MaximumLength(2000);

        RuleFor(command => command.SessionDate)
            .Must(date => date!.Value <= clock.GetUtcNow().AddDays(1))
            .When(command => command.SessionDate.HasValue)
            .WithMessage("Gelecek bir tarihe pratik kaydedilemez.");
    }
}
