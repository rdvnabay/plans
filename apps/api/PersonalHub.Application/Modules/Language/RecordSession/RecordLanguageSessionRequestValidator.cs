using FluentValidation;
using PersonalHub.Application.Modules.Language.Contracts;

namespace PersonalHub.Application.Modules.Language.RecordSession;

public sealed class RecordLanguageSessionRequestValidator : AbstractValidator<RecordLanguageSessionRequest>
{
    private static readonly string[] ActivityTypes = ["reading", "listening", "speaking", "writing", "flashcards"];

    public RecordLanguageSessionRequestValidator()
    {
        RuleFor(request => request.DurationMinutes).InclusiveBetween(1, 1440);
        RuleFor(request => request.ActivityType)
            .Must(value => ActivityTypes.Contains(value, StringComparer.OrdinalIgnoreCase));
        RuleFor(request => request.Notes).MaximumLength(2000);
        RuleFor(request => request.SessionDate)
            .Must(date => date!.Value <= DateTimeOffset.UtcNow.AddDays(1))
            .When(request => request.SessionDate.HasValue)
            .WithMessage("Gelecek bir tarihe pratik kaydedilemez.");
    }
}
