using FluentValidation;

namespace PersonalHub.Modules.Tech.Api.Contracts;

public sealed class UpdateTopicStatusRequestValidator : AbstractValidator<UpdateTopicStatusRequest>
{
    public UpdateTopicStatusRequestValidator()
    {
        RuleFor(request => request.TopicId).NotEmpty().MaximumLength(100);
        RuleFor(request => request.Status).IsInEnum();
    }
}
