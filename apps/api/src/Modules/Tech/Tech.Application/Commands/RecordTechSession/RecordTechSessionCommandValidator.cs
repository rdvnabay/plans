using FluentValidation;

namespace PersonalHub.Modules.Tech.Application.Commands.RecordTechSession;

public sealed class RecordTechSessionCommandValidator : AbstractValidator<RecordTechSessionCommand>
{
    public RecordTechSessionCommandValidator()
    {
        RuleFor(command => command.TopicId)
            .NotEmpty()
            .MaximumLength(100);

        RuleFor(command => command.TopicTitle)
            .NotEmpty()
            .MaximumLength(200);

        RuleFor(command => command.DurationMinutes)
            .InclusiveBetween(1, 1440);

        RuleFor(command => command.Notes)
            .MaximumLength(2000);
    }
}
