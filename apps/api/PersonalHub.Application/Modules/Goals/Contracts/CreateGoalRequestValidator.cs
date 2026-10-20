using FluentValidation;
using PersonalHub.Application.Modules.Goals.Contracts;
using PersonalHub.Domain.Goals;
using PersonalHub.Domain.SharedKernel;

namespace PersonalHub.Application.Modules.Goals.Contracts;

public sealed class CreateGoalRequestValidator : AbstractValidator<CreateGoalRequest>
{
    private static readonly string[] ModuleKeys = SessionModules.All.Select(module => module.Key).ToArray();

    public CreateGoalRequestValidator()
    {
        RuleFor(request => request.ModuleKey).Must(value => ModuleKeys.Contains(value, StringComparer.OrdinalIgnoreCase));
        RuleFor(request => request.Title).NotEmpty().MaximumLength(200);
        RuleFor(request => request.PeriodType).Must(value => GoalPeriods.All.Contains(value, StringComparer.OrdinalIgnoreCase));
        RuleFor(request => request.TargetMinutes).InclusiveBetween(1, 100000);
    }
}
