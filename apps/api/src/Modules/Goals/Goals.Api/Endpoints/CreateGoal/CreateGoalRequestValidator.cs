using FluentValidation;
using PersonalHub.BuildingBlocks.Domain.SharedKernel;
using PersonalHub.Domain.Goals;
using PersonalHub.Modules.Goals.Application.Contracts;

namespace PersonalHub.Modules.Goals.Api.Endpoints.CreateGoal;

public sealed class CreateGoalRequestValidator : AbstractValidator<CreateGoalRequest>
{
    private static readonly string[] ModuleKeys = SessionModules.All
        .Select(module => module.Key)
        .ToArray();

    public CreateGoalRequestValidator()
    {
        RuleFor(request => request.ModuleKey)
            .Must(value => ModuleKeys.Contains(value, StringComparer.OrdinalIgnoreCase));

        RuleFor(request => request.Title)
            .NotEmpty()
            .MaximumLength(200);

        RuleFor(request => request.PeriodType)
            .Must(value => GoalPeriods.All.Contains(value, StringComparer.OrdinalIgnoreCase));

        RuleFor(request => request.TargetMinutes)
            .InclusiveBetween(1, 100000);
    }
}
