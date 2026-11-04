using FluentValidation;

namespace PersonalHub.Modules.Books.Api.Endpoints.CreateBook;

public sealed class CreateBookRequestValidator : AbstractValidator<CreateBookRequest>
{
    public CreateBookRequestValidator()
    {
        RuleFor(request => request.Title).NotEmpty().MaximumLength(250);
        RuleFor(request => request.Author).NotEmpty().MaximumLength(150);
        RuleFor(request => request.Isbn).MaximumLength(20);
        RuleFor(request => request.Category).MaximumLength(500);
        RuleFor(request => request.TotalPages).InclusiveBetween(1, 100000);
        RuleFor(request => request.Status).IsInEnum();
    }
}
