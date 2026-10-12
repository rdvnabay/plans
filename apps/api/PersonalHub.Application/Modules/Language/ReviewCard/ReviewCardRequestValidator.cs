using FluentValidation;
using PersonalHub.Application.Modules.Language.Contracts;

namespace PersonalHub.Application.Modules.Language.ReviewCard;

public sealed class ReviewCardRequestValidator : AbstractValidator<ReviewCardRequest>
{
    public ReviewCardRequestValidator() => RuleFor(request => request.Result).IsInEnum();
}
