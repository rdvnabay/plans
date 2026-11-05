using FluentValidation;

namespace PersonalHub.Modules.Books.Application.Commands.RecordReadingSession;

public sealed class RecordReadingSessionCommandValidator : AbstractValidator<RecordReadingSessionCommand>
{
    public RecordReadingSessionCommandValidator()
    {
        RuleFor(command => command.NewCurrentPage)
            .GreaterThanOrEqualTo(0);

        RuleFor(command => command.DurationMinutes)
            .InclusiveBetween(0, 1440);

        RuleFor(command => command.Notes)
            .MaximumLength(2000);

        RuleFor(command => command.StartPage)
            .GreaterThanOrEqualTo(0)
            .When(command => command.StartPage.HasValue);

        RuleFor(command => command.EndPage)
            .GreaterThanOrEqualTo(0)
            .When(command => command.EndPage.HasValue);

        RuleFor(command => command.EndPage)
            .GreaterThanOrEqualTo(command => command.StartPage!.Value)
            .When(command => command.StartPage.HasValue && command.EndPage.HasValue);

        RuleFor(command => command.EndPage)
            .LessThanOrEqualTo(command => command.NewCurrentPage)
            .When(command => command.EndPage.HasValue);
    }
}
