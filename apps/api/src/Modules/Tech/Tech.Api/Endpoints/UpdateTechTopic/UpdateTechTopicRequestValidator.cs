using FluentValidation;

namespace PersonalHub.Modules.Tech.Api.Endpoints.UpdateTechTopic;

public sealed class UpdateTechTopicRequestValidator : AbstractValidator<UpdateTechTopicRequest>
{
    public UpdateTechTopicRequestValidator()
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