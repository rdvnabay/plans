using FluentValidation;
using PersonalHub.Modules.Islam.Application.Contracts;

namespace PersonalHub.Modules.Islam.Application.Commands.UpdateIslamTopic;

public sealed class UpdateIslamTopicCommandValidator : AbstractValidator<UpdateIslamTopicCommand>
{
    public UpdateIslamTopicCommandValidator()
    {
        RuleFor(command => command.CategoryId).NotEmpty();
        RuleFor(command => command.TopicId).NotEmpty();
        RuleFor(command => command.Request).SetValidator(new CreateIslamTopicRequestValidator());
    }
}
