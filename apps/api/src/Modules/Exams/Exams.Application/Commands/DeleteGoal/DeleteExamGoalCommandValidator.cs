using FluentValidation;

namespace PersonalHub.Modules.Exams.Application.Commands.DeleteGoal;

public sealed class DeleteExamGoalCommandValidator : AbstractValidator<DeleteExamGoalCommand>
{
    public DeleteExamGoalCommandValidator()
    {
        RuleFor(command => command.UserId).NotEmpty();
        RuleFor(command => command.GoalId).NotEmpty();
    }
}
