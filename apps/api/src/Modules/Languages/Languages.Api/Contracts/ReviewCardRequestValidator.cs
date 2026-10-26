using FluentValidation;

namespace PersonalHub.Modules.Languages.Api.Contracts;

public sealed class ReviewCardRequestValidator : AbstractValidator<ReviewCardRequest>
{
    public ReviewCardRequestValidator() => RuleFor(request => request.Result).IsInEnum();
}
