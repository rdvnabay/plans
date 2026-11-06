using FluentValidation;

namespace PersonalHub.Modules.Islam.Application.Commands.AddIslamTopic;

public sealed class AddIslamTopicCommandValidator : AbstractValidator<AddIslamTopicCommand>
{
    public AddIslamTopicCommandValidator()
    {
        RuleFor(command => command.CategoryId).NotEmpty();
        RuleFor(command => command.Title).NotEmpty().MaximumLength(200);
        RuleFor(command => command.Description).MaximumLength(1000);
        RuleFor(command => command.Order).GreaterThanOrEqualTo(1);
    }
}
