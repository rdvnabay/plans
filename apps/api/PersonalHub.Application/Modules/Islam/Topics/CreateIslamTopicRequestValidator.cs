using FluentValidation;
using PersonalHub.Application.Modules.Islam.Contracts;

namespace PersonalHub.Application.Modules.Islam.Topics;

public sealed class CreateIslamTopicRequestValidator : AbstractValidator<CreateIslamTopicRequest>
{
    public CreateIslamTopicRequestValidator()
    {
        RuleFor(request => request.Title).NotEmpty().MaximumLength(200);
        RuleFor(request => request.Description).MaximumLength(1000);
        RuleFor(request => request.Order).GreaterThanOrEqualTo(1);
    }
}
