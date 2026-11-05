using FluentValidation;
using PersonalHub.Modules.Exams.Application.Commands.UpdateTopic;

namespace PersonalHub.Modules.Exams.Application.Validation;

public sealed class UpdateExamTopicCommandValidator : AbstractValidator<UpdateExamTopicCommand>
{
    public UpdateExamTopicCommandValidator()
    {
        RuleFor(command => command.SubjectId).NotEmpty();
        RuleFor(command => command.TopicId).NotEmpty();
        RuleFor(command => command.Name).NotEmpty().MaximumLength(200);
        RuleFor(command => command.Order).GreaterThanOrEqualTo(1);
    }
}
