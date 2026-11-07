using FluentValidation;

namespace PersonalHub.Modules.Tech.Application.Commands.AddTechTopic;

public sealed class AddTechTopicCommandValidator : AbstractValidator<AddTechTopicCommand>
{
    public AddTechTopicCommandValidator()
    {
        RuleFor(command => command.PhaseId.Value)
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
