using FluentValidation;

namespace PersonalHub.Modules.Tech.Application.Commands.UpdateTechTopic;

public sealed class UpdateTechTopicCommandValidator : AbstractValidator<UpdateTechTopicCommand>
{
    public UpdateTechTopicCommandValidator()
    {
        RuleFor(command => command.PhaseId.Value)
            .NotEmpty();

        RuleFor(command => command.TopicId.Value)
            .NotEmpty();

        RuleFor(command => command.Title)
            .NotEmpty()
            .MaximumLength(200);

        RuleFor(command => command.Tag)
            .MaximumLength(50);

        RuleFor(command => command.Order)
            .GreaterThanOrEqualTo(1);
    }
}
