using FluentValidation;

namespace PersonalHub.Modules.StudySessions.Application.Commands.UpdateExamStudySession;

public sealed class UpdateExamStudySessionCommandValidator : AbstractValidator<UpdateExamStudySessionCommand>
{
    public UpdateExamStudySessionCommandValidator()
    {
        RuleFor(command => command.DurationMinutes)
            .InclusiveBetween(0, 1440);

        RuleFor(command => command.CorrectCount)
            .InclusiveBetween(0, 100_000);

        RuleFor(command => command.IncorrectCount)
            .InclusiveBetween(0, 100_000);

        RuleFor(command => command.EmptyCount)
            .InclusiveBetween(0, 100_000);

        RuleFor(command => command)
            .Must(command =>
                (long)command.CorrectCount
                + command.IncorrectCount
                + command.EmptyCount <= 100_000)
            .WithMessage("Toplam soru sayısı 100.000 değerini aşamaz.");

        RuleFor(command => command.Notes)
            .MaximumLength(2000);
    }
}
