using FluentValidation;
using PersonalHub.Application.Modules.Tech.Contracts;

namespace PersonalHub.Application.Modules.Tech.Contracts;

public sealed class UpdateTopicStatusRequestValidator : AbstractValidator<UpdateTopicStatusRequest>
{
    public UpdateTopicStatusRequestValidator()
    {
        RuleFor(request => request.TopicId).NotEmpty().MaximumLength(100);
        RuleFor(request => request.Status).IsInEnum();
    }
}
