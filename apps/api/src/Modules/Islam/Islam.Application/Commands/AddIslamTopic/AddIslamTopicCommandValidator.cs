using FluentValidation;
using PersonalHub.Modules.Islam.Application.Contracts;

namespace PersonalHub.Modules.Islam.Application.Commands.AddIslamTopic;

public sealed class AddIslamTopicCommandValidator : AbstractValidator<AddIslamTopicCommand>
{
    public AddIslamTopicCommandValidator()
    {
        RuleFor(command => command.CategoryId).NotEmpty();
        RuleFor(command => command.Request).SetValidator(new CreateIslamTopicRequestValidator());
    }
}
