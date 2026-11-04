using FluentValidation;

namespace PersonalHub.Modules.Tech.Api.Endpoints.AddTechTopic;

public sealed class AddTechTopicRequestValidator : AbstractValidator<AddTechTopicRequest>
{
    public AddTechTopicRequestValidator()
    {
        RuleFor(request => request.Title)
            .NotEmpty()
            .MaximumLength(200);

        RuleFor(request => request.Tag)
            .MaximumLength(50);

        RuleFor(request => request.Order)
            .GreaterThanOrEqualTo(1);
    }
}