using FluentValidation;
using PersonalHub.Modules.Exams.Application.Commands.AddTopic;

namespace PersonalHub.Modules.Exams.Application.Validation;

public sealed class AddExamTopicCommandValidator : AbstractValidator<AddExamTopicCommand>
{
    public AddExamTopicCommandValidator()
    {
        RuleFor(command => command.SubjectId).NotEmpty();
        RuleFor(command => command.Name).NotEmpty().MaximumLength(200);
        RuleFor(command => command.Order).GreaterThanOrEqualTo(1);
    }
}
