using FluentValidation;

namespace PersonalHub.Application.Modules.Books.Contracts;

public sealed class AddBookNoteRequestValidator : AbstractValidator<AddBookNoteRequest>
{
    public AddBookNoteRequestValidator()
    {
        RuleFor(request => request.Content).NotEmpty().MaximumLength(2000);
        RuleFor(request => request.PageNumber).GreaterThanOrEqualTo(0).When(request => request.PageNumber.HasValue);
    }
}
