using FluentValidation;

namespace PersonalHub.Application.Modules.Language.Contracts;

public sealed class ReviewCardRequestValidator : AbstractValidator<ReviewCardRequest>
{
    public ReviewCardRequestValidator() => RuleFor(request => request.Result).IsInEnum();
}
