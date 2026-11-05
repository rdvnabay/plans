using FluentValidation;

namespace PersonalHub.Modules.Books.Application.Commands.CreateBook;

public sealed class CreateBookCommandValidator : AbstractValidator<CreateBookCommand>
{
    public CreateBookCommandValidator()
    {
        RuleFor(command => command.Title)
            .NotEmpty()
            .MaximumLength(250);

        RuleFor(command => command.Author)
            .NotEmpty()
            .MaximumLength(150);

        RuleFor(command => command.TotalPages)
            .InclusiveBetween(1, 100000);
    }
}
