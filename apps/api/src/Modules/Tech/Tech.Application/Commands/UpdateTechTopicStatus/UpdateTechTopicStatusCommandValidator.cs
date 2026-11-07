using FluentValidation;

namespace PersonalHub.Modules.Tech.Application.Commands.UpdateTechTopicStatus;

public sealed class UpdateTechTopicStatusCommandValidator : AbstractValidator<UpdateTechTopicStatusCommand>
{
    public UpdateTechTopicStatusCommandValidator()
    {
        RuleFor(command => command.TopicId.Value)
            .NotEmpty();

        RuleFor(command => command.Status)
            .IsInEnum();
    }
}
