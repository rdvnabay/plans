using FluentValidation;

namespace PersonalHub.Modules.Exams.Api.Contracts;

public sealed class CreateTopicRequestValidator : AbstractValidator<CreateTopicRequest>
{
    public CreateTopicRequestValidator()
    {
        RuleFor(request => request.Name).NotEmpty().MaximumLength(200);
        RuleFor(request => request.Order).GreaterThanOrEqualTo(1);
    }
}
