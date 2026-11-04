using FluentValidation;

namespace PersonalHub.Modules.Books.Api.Endpoints.UpdateBook;

public sealed class UpdateBookRequestValidator : AbstractValidator<UpdateBookRequest>
{
    public UpdateBookRequestValidator()
    {
        RuleFor(request => request.Title).NotEmpty().MaximumLength(250);
        RuleFor(request => request.Author).NotEmpty().MaximumLength(150);
        RuleFor(request => request.Isbn).MaximumLength(20);
        RuleFor(request => request.Category).MaximumLength(500);
        RuleFor(request => request.TotalPages).InclusiveBetween(1, 100000);
        RuleFor(request => request.CurrentPage).InclusiveBetween(0, 100000)
            .LessThanOrEqualTo(request => request.TotalPages);
        RuleFor(request => request.Status).IsInEnum();
    }
}
