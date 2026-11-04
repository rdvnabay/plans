using FluentValidation;

namespace PersonalHub.Modules.StudySessions.Api.Endpoints.AdjustStudySession;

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
            .Must(request =>
                request.SessionDate.HasValue
                || request.DurationMinutes.HasValue
                || request.SubjectName is not null
                || request.StartPage.HasValue
                || request.EndPage.HasValue
                || request.Notes is not null)
            .WithMessage("Değiştirilecek en az bir alan gönderilmelidir.");

        RuleFor(request => request.SubjectName)
            .NotEmpty()
            .MaximumLength(200)
            .When(request => request.SubjectName is not null);

        RuleFor(request => request.StartPage)
            .GreaterThanOrEqualTo(0)
            .When(request => request.StartPage.HasValue);

        RuleFor(request => request.EndPage)
            .GreaterThanOrEqualTo(0)
            .When(request => request.EndPage.HasValue);

        RuleFor(request => request.Notes)
            .MaximumLength(2000)
            .When(request => request.Notes is not null);

        RuleFor(request => request)
            .Must(request =>
                !request.StartPage.HasValue
                || !request.EndPage.HasValue
                || request.EndPage >= request.StartPage)
            .WithMessage("Bitiş sayfası başlangıç sayfasından küçük olamaz.");
    }
}