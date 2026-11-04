using FluentValidation;

namespace PersonalHub.Modules.Tech.Api.Endpoints.UpdateTechTopicStatus;

public sealed class UpdateTechTopicStatusRequestValidator : AbstractValidator<UpdateTechTopicStatusRequest>
{
    public UpdateTechTopicStatusRequestValidator()
    {
        RuleFor(request => request.TopicId)
            .NotEmpty()
            .MaximumLength(100);

        RuleFor(request => request.Status)
            .IsInEnum();
    }
}