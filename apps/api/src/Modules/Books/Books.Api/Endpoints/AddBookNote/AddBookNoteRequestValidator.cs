using FluentValidation;

namespace PersonalHub.Modules.Books.Api.Endpoints.AddBookNote;

public sealed class AddBookNoteRequestValidator : AbstractValidator<AddBookNoteRequest>
{
    public AddBookNoteRequestValidator()
    {
        RuleFor(request => request.Content).NotEmpty().MaximumLength(2000);
        RuleFor(request => request.PageNumber).GreaterThanOrEqualTo(0).When(request => request.PageNumber.HasValue);
    }
}
