using FluentValidation;
using PersonalHub.Domain.Goals;

namespace PersonalHub.Modules.Goals.Application.Commands.UpdateGoal;

public sealed class UpdateGoalCommandValidator : AbstractValidator<UpdateGoalCommand>
{
    public UpdateGoalCommandValidator()
    {
        RuleFor(command => command.GoalId).NotEmpty();
        RuleFor(command => command.Title).NotEmpty().MaximumLength(200);
        RuleFor(command => command.PeriodType)
            .Must(value => GoalPeriods.All.Contains(value, StringComparer.OrdinalIgnoreCase));
        RuleFor(command => command.TargetMinutes).InclusiveBetween(1, 100000);
    }
}
