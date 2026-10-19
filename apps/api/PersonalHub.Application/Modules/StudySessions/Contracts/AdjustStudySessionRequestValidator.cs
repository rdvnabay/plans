using FluentValidation;

namespace PersonalHub.Application.Modules.StudySessions.Contracts;

public sealed class AdjustStudySessionRequestValidator : AbstractValidator<AdjustStudySessionRequest>
{
    private const int MaxDurationMinutes = 1440;

    public AdjustStudySessionRequestValidator(TimeProvider timeProvider)
    {
        RuleFor(request => request.DurationMinutes)
            .InclusiveBetween(0, MaxDurationMinutes)
            .When(request => request.DurationMinutes.HasValue);
        RuleFor(request => request.SessionDate)
            .Must(date => date!.Value <= timeProvider.GetUtcNow().AddDays(1))
            .When(request => request.SessionDate.HasValue)
            .WithMessage("Kayıt gelecek bir tarihe taşınamaz.");
        RuleFor(request => request)
            .Must(request => request.SessionDate.HasValue || request.DurationMinutes.HasValue)
            .WithMessage("Değiştirilecek en az bir alan gönderilmelidir.");
    }
}
