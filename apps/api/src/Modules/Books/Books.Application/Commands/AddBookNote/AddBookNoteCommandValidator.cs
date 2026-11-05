using FluentValidation;

namespace PersonalHub.Modules.Books.Application.Commands.AddBookNote;

public sealed class AddBookNoteCommandValidator : AbstractValidator<AddBookNoteCommand>
{
    public AddBookNoteCommandValidator()
    {
        RuleFor(command => command.Content)
            .NotEmpty()
            .MaximumLength(2000);

        RuleFor(command => command.PageNumber)
            .GreaterThanOrEqualTo(0)
            .When(command => command.PageNumber.HasValue);
    }
}
