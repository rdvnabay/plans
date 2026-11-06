using FluentValidation;

namespace PersonalHub.Modules.Languages.Api.Endpoints;

public sealed class ReviewCardRequestValidator : AbstractValidator<ReviewCardRequest>
{
    public ReviewCardRequestValidator()
    {
        RuleFor(x => x.Result)
            .IsInEnum();
    }
}
