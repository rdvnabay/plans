using FluentValidation;

namespace PersonalHub.Modules.Islam.Application.Commands.RecordIslamSession;

public sealed class RecordIslamSessionCommandValidator : AbstractValidator<RecordIslamSessionCommand>
{
    public RecordIslamSessionCommandValidator()
    {
        RuleFor(command => command.UserId).NotEmpty();
        RuleFor(command => command.TopicId).NotEmpty().MaximumLength(100);
        RuleFor(command => command.TopicTitle).NotEmpty().MaximumLength(200);
        RuleFor(command => command.DurationMinutes).InclusiveBetween(1, 1440);
        RuleFor(command => command.Notes).MaximumLength(2000);
        RuleFor(command => command.ReferenceSource).MaximumLength(500);
    }
}
