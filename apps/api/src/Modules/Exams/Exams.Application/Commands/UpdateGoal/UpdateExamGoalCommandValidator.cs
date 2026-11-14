using FluentValidation;

namespace PersonalHub.Modules.Exams.Application.Commands.UpdateGoal;

public sealed class UpdateExamGoalCommandValidator : AbstractValidator<UpdateExamGoalCommand>
{
    public UpdateExamGoalCommandValidator()
    {
        RuleFor(command => command.UserId).NotEmpty();
        RuleFor(command => command.GoalId).NotEmpty();
        ExamGoalValidationRules.Apply(this);
    }
}
