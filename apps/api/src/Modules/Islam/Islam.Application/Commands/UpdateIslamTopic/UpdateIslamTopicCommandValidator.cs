using FluentValidation;

namespace PersonalHub.Modules.Islam.Application.Commands.UpdateIslamTopic;

public sealed class UpdateIslamTopicCommandValidator : AbstractValidator<UpdateIslamTopicCommand>
{
    public UpdateIslamTopicCommandValidator()
    {
        RuleFor(command => command.CategoryId).NotEmpty();
        RuleFor(command => command.TopicId).NotEmpty();
        RuleFor(command => command.Title).NotEmpty().MaximumLength(200);
        RuleFor(command => command.Description).MaximumLength(1000);
        RuleFor(command => command.Order).GreaterThanOrEqualTo(1);
    }
}
