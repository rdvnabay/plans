using FluentValidation;

namespace PersonalHub.Modules.Islam.Application.Commands.AddIslamNote;

public sealed class AddIslamNoteCommandValidator : AbstractValidator<AddIslamNoteCommand>
{
    public AddIslamNoteCommandValidator()
    {
        RuleFor(command => command.UserId).NotEmpty();
        RuleFor(command => command.TopicId).NotEmpty();
        RuleFor(command => command.Title).NotEmpty().MaximumLength(200);
        RuleFor(command => command.Content).NotEmpty().MaximumLength(10000);
        RuleFor(command => command.ReferenceSource).MaximumLength(500);
    }
}
