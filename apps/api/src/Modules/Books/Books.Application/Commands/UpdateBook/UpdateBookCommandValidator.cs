using FluentValidation;
using PersonalHub.Domain.Books;

namespace PersonalHub.Modules.Books.Application.Commands.UpdateBook;

public sealed class UpdateBookCommandValidator : AbstractValidator<UpdateBookCommand>
{
    public UpdateBookCommandValidator()
    {
        RuleFor(command => command.Title)
            .NotEmpty()
            .MaximumLength(250);

        RuleFor(command => command.Author)
            .NotEmpty()
            .MaximumLength(150);

        RuleFor(command => command.TotalPages)
            .InclusiveBetween(1, 100000);

        RuleFor(command => command.CurrentPage)
            .InclusiveBetween(0, 100000)
            .LessThanOrEqualTo(command => command.TotalPages);

        RuleFor(command => command.Status)
            .Must(status => Enum.IsDefined(typeof(BookStatus), status));
    }
}
