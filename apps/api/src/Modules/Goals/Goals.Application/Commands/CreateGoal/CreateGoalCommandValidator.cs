using FluentValidation;
using PersonalHub.BuildingBlocks.Domain.SharedKernel;
using PersonalHub.Domain.Goals;

namespace PersonalHub.Modules.Goals.Application.Commands.CreateGoal;

public sealed class CreateGoalCommandValidator : AbstractValidator<CreateGoalCommand>
{
    private static readonly string[] ModuleKeys = SessionModules.All.Select(module => module.Key).ToArray();

    public CreateGoalCommandValidator()
    {
        RuleFor(command => command.ModuleKey)
            .Must(value => ModuleKeys.Contains(value, StringComparer.OrdinalIgnoreCase));
        RuleFor(command => command.Title).NotEmpty().MaximumLength(200);
        RuleFor(command => command.PeriodType)
            .Must(value => GoalPeriods.All.Contains(value, StringComparer.OrdinalIgnoreCase));
        RuleFor(command => command.TargetMinutes).InclusiveBetween(1, 100000);
    }
}
