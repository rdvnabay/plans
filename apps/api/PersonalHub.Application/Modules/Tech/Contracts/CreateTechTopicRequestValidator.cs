using FluentValidation;
using PersonalHub.Application.Modules.Tech.Contracts;

namespace PersonalHub.Application.Modules.Tech.Contracts;

public sealed class CreateTechTopicRequestValidator : AbstractValidator<CreateTechTopicRequest>
{
    public CreateTechTopicRequestValidator()
    {
        RuleFor(request => request.Title).NotEmpty().MaximumLength(200);
        RuleFor(request => request.Tag).MaximumLength(50);
        RuleFor(request => request.Order).GreaterThanOrEqualTo(1);
    }
}
