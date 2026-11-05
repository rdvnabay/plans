using FluentValidation;
using PersonalHub.Modules.Islam.Application.Contracts;

namespace PersonalHub.Modules.Islam.Application.Commands.AddIslamNote;

public sealed class AddIslamNoteCommandValidator : AbstractValidator<AddIslamNoteCommand>
{
    public AddIslamNoteCommandValidator()
    {
        RuleFor(command => command.UserId).NotEmpty();
        RuleFor(command => command.Request).SetValidator(new CreateIslamNoteRequestValidator());
    }
}
