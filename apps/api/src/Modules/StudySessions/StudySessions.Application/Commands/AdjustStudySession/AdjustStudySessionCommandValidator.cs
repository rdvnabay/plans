using FluentValidation;

namespace PersonalHub.Modules.StudySessions.Application.Commands.AdjustStudySession;

public sealed class AdjustStudySessionCommandValidator : AbstractValidator<AdjustStudySessionCommand>
{
    private const int MaxDurationMinutes = 1440;

    public AdjustStudySessionCommandValidator(TimeProvider timeProvider)
    {
        RuleFor(command => command.DurationMinutes)
            .InclusiveBetween(0, MaxDurationMinutes)
            .When(command => command.DurationMinutes.HasValue);

        RuleFor(command => command.SessionDate)
            .Must(date => date!.Value <= timeProvider.GetUtcNow().AddDays(1))
            .When(command => command.SessionDate.HasValue)
            .WithMessage("Kayıt gelecek bir tarihe taşınamaz.");

        RuleFor(command => command)
            .Must(command =>
                command.SessionDate.HasValue
                || command.DurationMinutes.HasValue
                || command.SubjectName is not null
                || command.StartPage.HasValue
                || command.EndPage.HasValue
                || command.Notes is not null)
            .WithMessage("Değiştirilecek en az bir alan gönderilmelidir.");

        RuleFor(command => command.SubjectName)
            .NotEmpty()
            .MaximumLength(200)
            .When(command => command.SubjectName is not null);

        RuleFor(command => command.StartPage)
            .GreaterThanOrEqualTo(0)
            .When(command => command.StartPage.HasValue);

        RuleFor(command => command.EndPage)
            .GreaterThanOrEqualTo(0)
            .When(command => command.EndPage.HasValue);

        RuleFor(command => command.Notes)
            .MaximumLength(2000)
            .When(command => command.Notes is not null);

        RuleFor(command => command)
            .Must(command =>
                !command.StartPage.HasValue
                || !command.EndPage.HasValue
                || command.EndPage >= command.StartPage)
            .WithMessage("Bitiş sayfası başlangıç sayfasından küçük olamaz.");
    }
}
