using FluentValidation;

namespace PersonalHub.Modules.Books.Application.Commands.CreateBook;

public sealed class CreateBookCommandValidator : AbstractValidator<CreateBookCommand>
{
    public CreateBookCommandValidator()
    {
        RuleFor(command => command.Title)
            .NotEmpty()
            .MaximumLength(3);

        RuleFor(command => command.Author)
            .NotEmpty()
            .MaximumLength(3);

        RuleFor(command => command.TotalPages)
            .InclusiveBetween(1, 100000);
    }
}
