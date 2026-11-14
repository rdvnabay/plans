using FluentValidation;

namespace PersonalHub.Modules.Exams.Application.Commands.CreateGoal;

public sealed class CreateExamGoalCommandValidator : AbstractValidator<CreateExamGoalCommand>
{
    public CreateExamGoalCommandValidator()
    {
        RuleFor(command => command.UserId).NotEmpty();
        RuleFor(command => command.ExamType).IsInEnum();
        ExamGoalValidationRules.Apply(this);
    }
}
