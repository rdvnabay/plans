using FluentValidation;

namespace PersonalHub.Modules.Exams.Api.Endpoints.UpdateTopic;

public sealed class UpdateTopicRequestValidator : AbstractValidator<UpdateTopicRequest>
{
    public UpdateTopicRequestValidator()
    {
        RuleFor(request => request.Name)
            .NotEmpty()
            .MaximumLength(200);

        RuleFor(request => request.Order)
            .GreaterThanOrEqualTo(1);
    }
}