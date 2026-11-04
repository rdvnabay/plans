using FluentValidation;

namespace PersonalHub.Modules.Exams.Api.Endpoints.AddTopic;

public sealed class AddTopicRequestValidator : AbstractValidator<AddTopicRequest>
{
    public AddTopicRequestValidator()
    {
        RuleFor(request => request.Name)
            .NotEmpty()
            .MaximumLength(200);

        RuleFor(request => request.Order)
            .GreaterThanOrEqualTo(1);
    }
}